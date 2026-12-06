"""Shared base for Automation Analyzer entities on one service device."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, NAME, VERSION
from .coordinator import AutomationAnalyzerCoordinator


def service_device(entry_id: str) -> DeviceInfo:
    """The one Automation Analyzer service device of a config entry."""
    return DeviceInfo(
        identifiers={(DOMAIN, entry_id)},
        name=NAME,
        entry_type=DeviceEntryType.SERVICE,
        sw_version=VERSION,
    )


class AutomationAnalyzerEntity(CoordinatorEntity[AutomationAnalyzerCoordinator]):
    """Coordinator entity named by translation key, unique per entry and key."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: AutomationAnalyzerCoordinator, entry_id: str, key: str) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_device_info = service_device(entry_id)
