"""Automation Analyzer integration inside Home Assistant Core."""

from __future__ import annotations

from homeassistant.components import frontend
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer.const import CARD_URL, DOMAIN, PANEL_URL_PATH, VERSION


async def _setup(hass: HomeAssistant) -> MockConfigEntry:
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "lovelace", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_setup_registers_card_resource_and_admin_panel(hass: HomeAssistant) -> None:
    await _setup(hass)
    urls = [item["url"] for item in hass.data["lovelace"].resources.async_items()]
    assert urls == [f"{CARD_URL}?v={VERSION}"]
    panel = hass.data[frontend.DATA_PANELS][PANEL_URL_PATH]
    assert panel.require_admin is True
    assert panel.config["_panel_custom"]["name"] == "ha-automation-analyzer-panel"


async def test_existing_hacs_card_resource_is_not_duplicated(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data["lovelace"].resources
    await resources.async_load()
    await resources.async_create_item({"res_type": "module", "url": "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js"})
    await _setup(hass)
    assert len(list(resources.async_items())) == 1


async def test_summary_is_admin_only(hass: HomeAssistant, hass_ws_client, hass_read_only_access_token) -> None:
    await _setup(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json({"id": 1, "type": f"{DOMAIN}/summary"})
    response = await client.receive_json()
    assert response["success"] is False
    assert response["error"]["code"] == "unauthorized"


async def test_summary_returns_only_measured_aggregates(hass: HomeAssistant, hass_ws_client, monkeypatch) -> None:
    await _setup(hass)

    async def trace_list(_hass, domain, item_id):
        assert domain == "automation" and item_id is None
        return [{"domain": "automation", "item_id": "test", "run_id": "PRIVATE-RUN", "trigger": "PRIVATE-TRIGGER", "script_execution": "error", "timestamp": {"start": "2026-09-27T08:00:00+02:00", "finish": "2026-09-27T08:00:01+02:00"}}]

    monkeypatch.setattr("custom_components.ha_automation_analyzer.websocket_api.async_list_traces", trace_list)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": f"{DOMAIN}/summary"})
    response = await client.receive_json()
    assert response["success"] is True
    result = response["result"]
    assert result["schema"] == "aa-trace-summary-v1"
    assert result["by_automation"]["test"]["error_count"] == 1
    assert result["durations_ms"] == [1000]
    assert "PRIVATE" not in repr(result)


def _sensor_entity_id(hass: HomeAssistant, entry: MockConfigEntry, key: str) -> str:
    from homeassistant.helpers import entity_registry as er

    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}")
    assert entity_id is not None, key
    return entity_id


async def test_count_sensors_service_and_event(hass: HomeAssistant, monkeypatch) -> None:
    from datetime import timedelta

    from homeassistant.helpers import device_registry as dr
    from homeassistant.util import dt as dt_util

    now = dt_util.utcnow()
    hass.states.async_set("automation.fresh", "on", {"id": "fresh", "last_triggered": now - timedelta(hours=1)})
    hass.states.async_set("automation.old", "on", {"id": "old", "last_triggered": now - timedelta(days=40)})
    hass.states.async_set("automation.off", "off", {"id": "off", "last_triggered": None})
    hass.states.async_set("automation.broken", "unavailable", {})
    traces: list[dict] = [{"domain": "automation", "item_id": "fresh", "run_id": "PRIVATE-RUN",
                           "script_execution": "error", "timestamp": {"start": now - timedelta(hours=1), "finish": None}}]

    async def trace_list(_hass, domain, item_id):
        assert domain == "automation" and item_id is None
        return traces

    monkeypatch.setattr("custom_components.ha_automation_analyzer.coordinator.async_list_traces", trace_list)
    entry = await _setup(hass)
    expected = {"automations_with_errors": "1", "stale_automations": "1",
                "unavailable_automations": "1", "disabled_automations": "1"}
    names = {"automations_with_errors": "Automations with errors (24 h)",
             "stale_automations": "Automations not triggered in 30 days",
             "unavailable_automations": "Unavailable automations",
             "disabled_automations": "Disabled automations"}
    for key, value in expected.items():
        state = hass.states.get(_sensor_entity_id(hass, entry, key))
        assert state is not None and state.state == value, (key, state)
        assert state.attributes["friendly_name"] == f"Automation Analyzer {names[key]}"
        assert "PRIVATE" not in repr(state.attributes)
    from homeassistant.helpers import entity_registry as er

    registry_entry = er.async_get(hass).async_get(_sensor_entity_id(hass, entry, "automations_with_errors"))
    assert registry_entry.translation_key == "automations_with_errors"
    device = dr.async_get(hass).async_get(registry_entry.device_id)
    assert device is not None and device.entry_type is dr.DeviceEntryType.SERVICE and device.sw_version == VERSION
    assert (DOMAIN, entry.entry_id) in device.identifiers

    events = []
    hass.bus.async_listen(f"{DOMAIN}_updated", events.append)
    response = await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, return_response=True)
    assert response == {"automations": 4, "with_errors_24h": 1, "not_triggered_30d": 1, "unavailable": 1, "disabled": 1}
    await hass.async_block_till_done()
    assert events == [], "unchanged counts fire no event"

    traces.append({"domain": "automation", "item_id": "old", "script_execution": "error",
                   "timestamp": {"start": now - timedelta(minutes=5), "finish": None}})
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert [event.data for event in events] == [
        {"automations": 4, "with_errors_24h": 2, "not_triggered_30d": 1, "unavailable": 1, "disabled": 1}]
    assert hass.states.get(_sensor_entity_id(hass, entry, "automations_with_errors")).state == "2"


async def test_refresh_service_is_admin_only(hass: HomeAssistant, hass_read_only_user) -> None:
    import pytest
    from homeassistant.core import Context
    from homeassistant.exceptions import Unauthorized

    await _setup(hass)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, return_response=True,
                                       context=Context(user_id=hass_read_only_user.id))


async def test_refresh_service_requires_a_loaded_entry(hass: HomeAssistant) -> None:
    import pytest
    from homeassistant.exceptions import ServiceValidationError

    entry = await _setup(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, return_response=True)
