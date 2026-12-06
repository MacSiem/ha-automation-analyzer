"""Refresh button: runs the administrator-only refresh action as the presser."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import AutomationAnalyzerConfigEntry
from .const import DOMAIN, SERVICE_REFRESH
from .entity import AutomationAnalyzerEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AutomationAnalyzerConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    async_add_entities([RefreshButton(entry.runtime_data.coordinator, entry.entry_id, "refresh")])


class RefreshButton(AutomationAnalyzerEntity, ButtonEntity):
    """Recount now. The action keeps its administrator check: the press
    context (the user who pressed) is passed on unchanged."""

    _attr_entity_category = EntityCategory.CONFIG

    @property
    def available(self) -> bool:
        # A refresh can recover a failed update, so the button stays usable.
        return True

    async def async_press(self) -> None:
        await self.hass.services.async_call(
            DOMAIN, SERVICE_REFRESH, {}, blocking=True, context=self._context,
        )
