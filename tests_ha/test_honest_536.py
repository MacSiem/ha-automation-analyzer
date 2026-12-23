"""5.3.6: shared errors that cannot be read are not reported as "no problem"."""

from __future__ import annotations

from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer import coordinator
from custom_components.ha_automation_analyzer.const import DOMAIN


async def test_problem_flag_is_not_off_when_shared_errors_cannot_be_read(hass, monkeypatch) -> None:
    async def unreadable(*_args):
        raise RuntimeError("traces")

    async def empty(*_args):
        return []

    for component in ("http", "lovelace", "trace"):
        assert await async_setup_component(hass, component, {})
    hass.states.async_set("automation.porch", "on", {"id": "porch"})
    monkeypatch.setattr(coordinator, "async_list_traces", empty)
    entry = MockConfigEntry(domain=DOMAIN, data={}, options={"expose_automations_with_errors": True}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    flag = er.async_get(hass).async_get_entity_id("binary_sensor", DOMAIN, f"{entry.entry_id}_automation_problems")
    assert hass.states.get(flag).state == "off"

    monkeypatch.setattr(coordinator, "async_list_traces", unreadable)
    await entry.runtime_data.coordinator.async_refresh()
    await hass.async_block_till_done()
    assert hass.states.get(flag).state == "unavailable"

    hass.states.async_set("automation.gate", "unavailable", {"id": "gate"})
    await entry.runtime_data.coordinator.async_refresh()
    await hass.async_block_till_done()
    assert hass.states.get(flag).state == "on", "a known problem is still said"
