"""Switch the HACS Dashboard resource of the card to the integration's copy."""

from __future__ import annotations

import voluptuous as vol

from homeassistant.components.repairs import RepairsFlow

from . import frontend


class LegacyCardResourceFlow(RepairsFlow):
    """Switch the old resource in place once the administrator confirms.

    The resource keeps its ID and only its URL changes, so dashboard cards keep
    loading. Afterwards removing the Dashboard entry in HACS deletes only its
    own files.
    """

    async def async_step_init(self, user_input=None):
        # Home Assistant passes the issue data to the first step; the change
        # happens only after the administrator submits the confirm step.
        return await self.async_step_confirm()

    async def async_step_confirm(self, user_input=None):
        errors = {}
        if user_input is not None:
            result = await frontend.async_switch_legacy_resource(self.hass)
            if result == "migration_required":
                errors["base"] = "legacy_resource_remains"
            elif result == "manual_required":
                errors["base"] = "resources_unavailable"
            else:
                return self.async_create_entry(title="", data={})
        urls = frontend.legacy_resource_urls(self.hass)
        return self.async_show_form(
            step_id="confirm", data_schema=vol.Schema({}), errors=errors,
            description_placeholders={"resources": ", ".join(urls) or "—"},
        )


async def async_create_fix_flow(hass, issue_id, data):
    """Create the repair flow; HA restricts Repairs to administrators."""
    return LegacyCardResourceFlow()
