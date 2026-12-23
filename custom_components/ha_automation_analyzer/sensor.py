"""Automation health sensors and the time of the last analysis."""

from __future__ import annotations

from dataclasses import dataclass, replace
from datetime import datetime

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers import entity_registry as er

from . import AutomationAnalyzerConfigEntry
from .const import DOMAIN, HEALTH_SCORE_KEY, RESTRICTED_OPTIONS
from .coordinator import AutomationAnalyzerCoordinator
from .entity import AutomationAnalyzerEntity


@dataclass(frozen=True, kw_only=True)
class AutomationCountDescription(SensorEntityDescription):
    """A sensor reading one count of the summary."""

    count_key: str


# unique_id is {entry_id}_{key}; the first four keys exist since 5.2.0 and never change.
SENSORS: tuple[AutomationCountDescription, ...] = (
    AutomationCountDescription(
        key="automations_with_errors", translation_key="automations_with_errors",
        count_key="with_errors_24h", entity_registry_enabled_default=False,
    ),
    AutomationCountDescription(key="stale_automations", translation_key="stale_automations", count_key="not_triggered_30d"),
    AutomationCountDescription(key="unavailable_automations", translation_key="unavailable_automations", count_key="unavailable"),
    AutomationCountDescription(
        key="disabled_automations", translation_key="disabled_automations",
        count_key="disabled", entity_registry_enabled_default=False,
    ),
    AutomationCountDescription(key="total_automations", translation_key="total_automations", count_key="automations"),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AutomationAnalyzerConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data.coordinator
    registry = er.async_get(hass)
    for key, option in RESTRICTED_OPTIONS.items():
        if not entry.options.get(option, False):
            continue
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}")
        registered = registry.async_get(entity_id) if entity_id else None
        if registered and registered.disabled_by is er.RegistryEntryDisabler.INTEGRATION:
            registry.async_update_entity(entity_id, disabled_by=None)
    entities: list[SensorEntity] = [
        AutomationCountSensor(coordinator, entry.entry_id, replace(description,
            entity_registry_enabled_default=bool(entry.options.get(RESTRICTED_OPTIONS[description.key], False)))
            if description.key in RESTRICTED_OPTIONS else description)
        for description in SENSORS
    ]
    entities.append(LastAnalysisSensor(coordinator, entry.entry_id, "last_analysis"))
    entities.append(HealthScoreSensor(coordinator, entry.entry_id, HEALTH_SCORE_KEY, bool(entry.options.get(RESTRICTED_OPTIONS[HEALTH_SCORE_KEY], False))))
    async_add_entities(entities)


class AutomationCountSensor(AutomationAnalyzerEntity, SensorEntity):
    """Number of automations in one health category."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    entity_description: AutomationCountDescription

    def __init__(
        self, coordinator: AutomationAnalyzerCoordinator, entry_id: str,
        description: AutomationCountDescription,
    ) -> None:
        super().__init__(coordinator, entry_id, description.key)
        self.entity_description = description

    @property
    def native_value(self) -> int | None:
        if self.entity_description.key in RESTRICTED_OPTIONS:
            return self.coordinator.restricted.get(self.entity_description.key)
        data = self.coordinator.data or {}
        return data.get(self.entity_description.count_key)

    @property
    def available(self) -> bool:
        # None found, but some automations have no id: "unknown", never 0.
        return super().available and (self.native_value is not None or (
            self.entity_description.key == "automations_with_errors"
            and self.coordinator.errors_shared and self.coordinator.errors_partial))


class LastAnalysisSensor(AutomationAnalyzerEntity, SensorEntity):
    """When the automation counts were last computed (diagnostic)."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def native_value(self) -> datetime | None:
        return self.coordinator.last_analysis

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.last_analysis is not None


class HealthScoreSensor(AutomationAnalyzerEntity, SensorEntity):
    """Keep the registered score sensor unavailable in shared HA state."""

    _attr_entity_registry_enabled_default = False
    def __init__(self, coordinator: AutomationAnalyzerCoordinator, entry_id: str, key: str, enabled: bool) -> None:
        super().__init__(coordinator, entry_id, key)
        self._attr_entity_registry_enabled_default = enabled

    @property
    def native_value(self) -> int | None:
        return self.coordinator.restricted.get(HEALTH_SCORE_KEY)

    @property
    def available(self) -> bool:
        # Nothing to rate, or some automations without an id: "unknown", never 0 or 100.
        return super().available and (
            self.native_value is not None or self.coordinator.health_not_applicable)
