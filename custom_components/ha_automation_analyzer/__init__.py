"""Automation Analyzer: an on-demand, redacted trace summary for HA."""

from __future__ import annotations

from dataclasses import dataclass
import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized, UnknownUser
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType
import homeassistant.helpers.config_validation as cv
import voluptuous as vol

from . import frontend, notifications, websocket_api
from .const import CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL, DOMAIN, SERVICE_REFRESH
from .coordinator import AutomationAnalyzerCoordinator
from .damaged_store import async_remove_copies, async_remove_with_copies

_LOGGER = logging.getLogger(__name__)
# Repair of 5.3.2. The card source is now settled automatically, so an
# open issue is removed on start-up after an update instead of staying in Repairs.
_RETIRED_ISSUES = ("legacy_card_resource",)
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PLATFORMS = [Platform.BINARY_SENSOR, Platform.BUTTON, Platform.SENSOR]


@dataclass(slots=True)
class RuntimeData:
    coordinator: AutomationAnalyzerCoordinator
    frontend: dict | None = None

    @property
    def panel_registered(self) -> bool:
        return bool(self.frontend and self.frontend.get("panel") is not None)

    @property
    def card_registration(self) -> str | None:
        return self.frontend.get("result") if self.frontend else None


type AutomationAnalyzerConfigEntry = ConfigEntry[RuntimeData]


def _delete_retired_issues(hass: HomeAssistant) -> None:
    for issue_id in _RETIRED_ISSUES:
        ir.async_delete_issue(hass, DOMAIN, issue_id)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    _delete_retired_issues(hass)

    async def _async_refresh(call: ServiceCall) -> ServiceResponse:
        # Same rule as Home Assistant admin services: a user call needs an
        # administrator; calls without a user (automations, scripts) are allowed.
        if call.context.user_id:
            user = await hass.auth.async_get_user(call.context.user_id)
            if user is None:
                raise UnknownUser(context=call.context)
            if not user.is_active or not user.is_admin:
                raise Unauthorized(context=call.context)
        entry = websocket_api.loaded_entry(hass)
        if entry is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        coordinator = entry.runtime_data.coordinator
        await coordinator.async_refresh()
        if not coordinator.last_update_success or coordinator.data is None:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="refresh_failed")
        return dict(coordinator.data) if call.return_response else None

    hass.services.async_register(
        DOMAIN, SERVICE_REFRESH, _async_refresh,
        schema=vol.Schema({}), supports_response=SupportsResponse.OPTIONAL,
    )
    # Registered without an entry too: the command then answers "not_loaded".
    websocket_api.async_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> bool:
    coordinator = AutomationAnalyzerCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    runtime = RuntimeData(coordinator=coordinator)
    entry.runtime_data = runtime
    try:
        coordinator.notifier.async_listen()
        await frontend.async_register_static(hass)
        # One source of the card (the newer of the integration's copy and a Dashboard
        # download), followed while HA runs; the panel imports the same module.
        runtime.frontend = await frontend.async_register(
            hass, entry.options.get(CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL))
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

        async def _async_started(_hass: HomeAssistant) -> None:
            # Automations finish loading at startup; recount once they exist.
            await coordinator.async_refresh()

        # Subscribed last: after a failed setup Home Assistant 2025.2 does not run
        # async_on_unload callbacks, so nothing that can fail may follow.
        entry.async_on_unload(async_at_started(hass, _async_started))
        entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    except BaseException:
        # Undo only what this attempt created; what was there before stays.
        await _async_unload_forwarded_platforms(hass, entry)
        await frontend.async_discard(hass, runtime.frontend)
        runtime.frontend = None
        await coordinator.notifier.async_stop()
        await coordinator.async_shutdown()
        raise
    return True


async def _async_unload_forwarded_platforms(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> None:
    """Unload platforms one by one: some may never have been set up."""
    for platform in PLATFORMS:
        try:
            await hass.config_entries.async_unload_platforms(entry, [platform])
        except ValueError:  # "Config entry was never loaded"
            _LOGGER.debug("Platform %s was not loaded", platform)
        except Exception:  # noqa: BLE001 - the setup error is the one to report
            _LOGGER.warning("Automation Analyzer cleanup after a failed setup was incomplete", exc_info=True)


async def _async_options_updated(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> bool:
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        # The entry stays loaded, so the card and the panel stay too.
        return False
    await frontend.async_unregister(hass, entry.runtime_data.frontend)
    entry.runtime_data.frontend = None
    await entry.runtime_data.coordinator.notifier.async_stop()
    if entry.disabled_by is not None:
        # Nobody updates them any more; the memory stays for when it is enabled again.
        notifications.dismiss(hass)
        ir.async_delete_issue(hass, DOMAIN, notifications.ISSUE_NOTIFY_SERVICE_MISSING)
        # Disabled: hand the card back to the Dashboard download (if any), as on removal.
        await _async_hand_back_card(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry) -> None:
    _delete_retired_issues(hass)
    # 5.3.5: nothing of the notifications stays behind (notification, repair, memory).
    notifications.dismiss(hass)
    ir.async_delete_issue(hass, DOMAIN, notifications.ISSUE_NOTIFY_SERVICE_MISSING)
    try:
        await async_remove_with_copies(hass, notifications.notification_store(hass))
    except Exception:  # noqa: BLE001 - removal must not fail on a storage error
        _LOGGER.warning("Automation Analyzer notification memory could not be removed", exc_info=True)
    try:
        await _async_hand_back_card(hass)
        await frontend.async_unregister_card(hass)
    finally:
        try:
            await async_remove_copies(hass, frontend.ownership_store(hass))
        except Exception:  # noqa: BLE001 - removal must not fail on a storage error
            _LOGGER.warning("Automation Analyzer copies of a damaged file could not be removed", exc_info=True)


async def _async_hand_back_card(hass: HomeAssistant) -> None:
    try:
        # With the Dashboard download on disk its resource takes over in place;
        # otherwise the integration's resource goes, since its path is gone after a restart.
        await frontend.async_remove_card_resources(hass)
    except Exception:  # noqa: BLE001 - removal must not fail on a resource error
        _LOGGER.warning("Automation Analyzer resource could not be handed back", exc_info=True)
