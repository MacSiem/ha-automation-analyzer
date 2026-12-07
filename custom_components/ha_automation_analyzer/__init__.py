"""Automation Analyzer: an on-demand, redacted trace summary for HA."""

from __future__ import annotations

from dataclasses import dataclass
import logging

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized, UnknownUser
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType
import homeassistant.helpers.config_validation as cv
import voluptuous as vol

from . import frontend, websocket_api
from .const import CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL, DOMAIN, SERVICE_REFRESH
from .coordinator import AutomationAnalyzerCoordinator

_LOGGER = logging.getLogger(__name__)
ISSUE_LEGACY_RESOURCE = "legacy_card_resource"
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
DATA_WS = f"{DOMAIN}_ws_registered"
PLATFORMS = [Platform.BINARY_SENSOR, Platform.BUTTON, Platform.SENSOR]


@dataclass(slots=True)
class RuntimeData:
    coordinator: AutomationAnalyzerCoordinator
    panel_registered: bool = False
    card_registration: str | None = None


type AutomationAnalyzerConfigEntry = ConfigEntry[RuntimeData]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    async def _async_refresh(call: ServiceCall) -> ServiceResponse:
        # Same rule as Home Assistant admin services: a user call needs an
        # administrator; calls without a user (automations, scripts) are allowed.
        if call.context.user_id:
            user = await hass.auth.async_get_user(call.context.user_id)
            if user is None:
                raise UnknownUser(context=call.context)
            if not user.is_admin:
                raise Unauthorized(context=call.context)
        entries = [entry for entry in hass.config_entries.async_entries(DOMAIN)
                   if entry.state is ConfigEntryState.LOADED]
        if not entries:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        coordinator = entries[0].runtime_data.coordinator
        await coordinator.async_refresh()
        if not coordinator.last_update_success or coordinator.data is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="refresh_failed")
        return dict(coordinator.data) if call.return_response else None

    hass.services.async_register(
        DOMAIN, SERVICE_REFRESH, _async_refresh,
        schema=vol.Schema({}), supports_response=SupportsResponse.OPTIONAL,
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> bool:
    coordinator = AutomationAnalyzerCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    runtime = RuntimeData(coordinator=coordinator)
    entry.runtime_data = runtime
    if not hass.data.get(DATA_WS):
        websocket_api.async_register(hass)
        hass.data[DATA_WS] = True
    await frontend.async_register_static(hass)
    runtime.card_registration = await frontend.async_register_card(hass)
    if runtime.card_registration == "migration_required":
        # A HACS Dashboard (or other) copy of the card is still a resource; the
        # repair switches it to the integration's copy without a gap.
        ir.async_create_issue(
            hass, DOMAIN, ISSUE_LEGACY_RESOURCE, is_fixable=True,
            severity=ir.IssueSeverity.WARNING, translation_key=ISSUE_LEGACY_RESOURCE,
        )
    elif runtime.card_registration != "extra_js_url":
        ir.async_delete_issue(hass, DOMAIN, ISSUE_LEGACY_RESOURCE)
    if entry.options.get(CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL):
        runtime.panel_registered = await frontend.async_register_panel(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    async def _async_started(_hass: HomeAssistant) -> None:
        # Automations finish loading at startup; recount once they exist.
        await coordinator.async_refresh()

    entry.async_on_unload(async_at_started(hass, _async_started))
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def _async_options_updated(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if entry.runtime_data.panel_registered:
        frontend.async_unregister_panel(hass)
        entry.runtime_data.panel_registered = False
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> None:
    ir.async_delete_issue(hass, DOMAIN, ISSUE_LEGACY_RESOURCE)
    try:
        # Its static path is gone after the next restart, so a resource on it
        # (for example the one the repair switched) would only show an error.
        await frontend.async_remove_card_resources(hass)
    except Exception:  # noqa: BLE001 - removal must not fail on a resource error
        _LOGGER.warning("Automation Analyzer resource could not be removed with the integration", exc_info=True)
    await frontend.async_unregister_card(hass)
