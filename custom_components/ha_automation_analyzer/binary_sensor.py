"""One problem flag for unavailable and explicitly shared automation errors."""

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
    """On when unavailable or when opted-in automation errors exist.

    Counts only: the state carries no automation names or identifiers.
    """

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    @property
    def is_on(self) -> bool | None:
        unavailable = (self.coordinator.data or {}).get("unavailable")
        errors = self.coordinator.restricted.get("automations_with_errors")
        if unavailable is None:
            return None
        # Shared errors that are not known are not "no problem": the traces could
        # not be read, or some automations have no id.
        if not unavailable and errors is None and self.coordinator.errors_shared:
            return None
        return bool(unavailable or errors)

    @property
    def available(self) -> bool:
        return super().available and (self.is_on is not None or (
            self.coordinator.errors_partial and bool(self.coordinator.data)))
