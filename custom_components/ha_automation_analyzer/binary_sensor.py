"""One problem flag for dashboards with unavailable automations."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import AutomationAnalyzerConfigEntry
from .entity import AutomationAnalyzerEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AutomationAnalyzerConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    async_add_entities([AutomationProblems(entry.runtime_data.coordinator, entry.entry_id, "automation_problems")])


class AutomationProblems(AutomationAnalyzerEntity, BinarySensorEntity):
    """On when an automation is unavailable.

    Counts only: the state carries no automation names or identifiers.
    """

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    @property
    def is_on(self) -> bool | None:
        unavailable = (self.coordinator.data or {}).get("unavailable")
        return bool(unavailable) if unavailable is not None else None

    @property
    def available(self) -> bool:
        return super().available and self.is_on is not None
