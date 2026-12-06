"""One problem flag for dashboards: errors in the last 24 hours or unavailable automations."""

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
    """On when an automation ended with an error in 24 hours or is unavailable.

    Counts only: the state carries no automation names or identifiers.
    """

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    @property
    def is_on(self) -> bool | None:
        data = self.coordinator.data or {}
        errors, unavailable = data.get("with_errors_24h"), data.get("unavailable")
        if errors is None and unavailable is None:
            return None
        return bool(errors) or bool(unavailable)

    @property
    def available(self) -> bool:
        return super().available and self.is_on is not None
