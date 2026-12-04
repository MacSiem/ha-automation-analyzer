"""Count-only automation health sensors."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.sensor import (
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import AutomationAnalyzerConfigEntry
from .const import DOMAIN, NAME, VERSION
from .coordinator import AutomationAnalyzerCoordinator


@dataclass(frozen=True, kw_only=True)
class AutomationCountDescription(SensorEntityDescription):
    """A sensor reading one count of the summary."""

    count_key: str


SENSORS: tuple[AutomationCountDescription, ...] = (
    AutomationCountDescription(key="automations_with_errors", translation_key="automations_with_errors", count_key="with_errors_24h"),
    AutomationCountDescription(key="stale_automations", translation_key="stale_automations", count_key="not_triggered_30d"),
    AutomationCountDescription(key="unavailable_automations", translation_key="unavailable_automations", count_key="unavailable"),
    AutomationCountDescription(key="disabled_automations", translation_key="disabled_automations", count_key="disabled"),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AutomationAnalyzerConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data.coordinator
    async_add_entities(AutomationCountSensor(coordinator, entry.entry_id, description) for description in SENSORS)


class AutomationCountSensor(CoordinatorEntity[AutomationAnalyzerCoordinator], SensorEntity):
    """Number of automations in one health category."""

    _attr_has_entity_name = True
    _attr_state_class = SensorStateClass.MEASUREMENT
    entity_description: AutomationCountDescription

    def __init__(
        self, coordinator: AutomationAnalyzerCoordinator, entry_id: str,
        description: AutomationCountDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry_id)},
            name=NAME,
            entry_type=DeviceEntryType.SERVICE,
            sw_version=VERSION,
        )

    @property
    def native_value(self) -> int | None:
        data = self.coordinator.data or {}
        return data.get(self.entity_description.count_key)

    @property
    def available(self) -> bool:
        return super().available and self.native_value is not None
