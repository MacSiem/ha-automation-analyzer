"""Single-instance setup, sidebar panel, shared entities and notifications."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import SelectSelector, SelectSelectorConfig

from .const import CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL, DOMAIN, NAME, RESTRICTED_OPTIONS
from .notifications import (
    CONF_NOTIFY_PROBLEMS,
    CONF_NOTIFY_SERVICES,
    CONF_SEND_TEST,
    async_send_test,
    notification_config,
)

# notify.send_message needs a notify entity; persistent_notification is sent anyway.
_NOT_A_PHONE = {"send_message", "persistent_notification"}


def notify_services(hass, saved=()) -> list[str]:
    """notify.<name> services an administrator can choose, plus saved ones that are gone now."""
    try:
        available = set(hass.services.async_services().get("notify", {}))
    except Exception:  # noqa: BLE001 - notify not loaded
        available = set()
    return sorted((available - _NOT_A_PHONE) | set(saved))


def options_from_input(user_input: dict[str, Any], previous: Any) -> dict[str, Any]:
    """Options to store; the test checkbox is an action, never a setting."""
    data = {key: value for key, value in user_input.items() if key != CONF_SEND_TEST}
    config = notification_config(previous)
    data[CONF_NOTIFY_PROBLEMS] = bool(user_input.get(CONF_NOTIFY_PROBLEMS, config["enabled"]))
    services = user_input.get(CONF_NOTIFY_SERVICES, config["notify_services"])
    data[CONF_NOTIFY_SERVICES] = notification_config({CONF_NOTIFY_SERVICES: services})["notify_services"]
    return data


class AutomationAnalyzerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Zero-input setup."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title=NAME, data={})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return AutomationAnalyzerOptionsFlow()


class AutomationAnalyzerOptionsFlow(OptionsFlow):
    """Sidebar panel, shared entities and problem notifications."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        options = self.config_entry.options
        if user_input is not None:
            data = options_from_input(user_input, options)
            if user_input.get(CONF_SEND_TEST):
                await async_send_test(self.hass, notification_config(data))
            return self.async_create_entry(data=data)
        config = notification_config(options)
        schema: dict[Any, Any] = {
            vol.Required(CONF_SHOW_PANEL, default=options.get(CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL)): bool,
            **{vol.Required(option, default=options.get(option, False)): bool
               for option in RESTRICTED_OPTIONS.values()},
            vol.Required(CONF_NOTIFY_PROBLEMS, default=config["enabled"]): bool,
        }
        choices = notify_services(self.hass, config["notify_services"])
        if choices:
            schema[vol.Optional(CONF_NOTIFY_SERVICES, default=config["notify_services"])] = SelectSelector(
                SelectSelectorConfig(options=choices, multiple=True, custom_value=False))
        schema[vol.Optional(CONF_SEND_TEST, default=False)] = bool
        return self.async_show_form(step_id="init", data_schema=vol.Schema(schema))
