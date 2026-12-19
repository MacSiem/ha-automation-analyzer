"""Automation Analyzer integration inside Home Assistant Core."""

from __future__ import annotations

from datetime import datetime
import re

import pytest
from homeassistant.components import frontend
from homeassistant.components.trace import async_store_trace
from homeassistant.components.trace.const import DATA_TRACE, DATA_TRACE_STORE
from homeassistant.components.trace.models import RestoredTrace
from homeassistant.core import Context, HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer.const import CARD_URL, DOMAIN, PANEL_URL_PATH, VERSION


def _failed_trace(item_id: str, started: datetime) -> dict:
    short = {
        "domain": "automation", "item_id": item_id, "run_id": f"run-{item_id}",
        "state": "stopped", "script_execution": "error",
        "timestamp": {"start": started.isoformat(), "finish": None},
    }
    return {
        "short_dict": short,
        "extended_dict": {**short, "context": Context().as_dict()},
    }


def _add_failed_trace(hass: HomeAssistant, item_id: str, started: datetime) -> None:
    trace = RestoredTrace(_failed_trace(item_id, started))
    async_store_trace(hass, trace, stored_traces=5)


async def _setup(hass: HomeAssistant, entry: MockConfigEntry | None = None) -> MockConfigEntry:
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "lovelace", {})
    if entry is None:
        entry = MockConfigEntry(domain=DOMAIN, data={}, unique_id=DOMAIN)
        entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_setup_registers_card_resource_and_admin_panel(hass: HomeAssistant) -> None:
    await _setup(hass)
    urls = [item["url"] for item in hass.data["lovelace"].resources.async_items()]
    assert len(urls) == 1 and re.fullmatch(rf"{re.escape(CARD_URL)}\?v={re.escape(VERSION)}&h=[0-9a-f]{{12}}", urls[0]), urls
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


async def test_setup_loads_core_saved_traces_before_any_admin_request(hass: HomeAssistant, monkeypatch) -> None:
    from unittest.mock import AsyncMock

    from homeassistant.util import dt as dt_util

    assert await async_setup_component(hass, "trace", {})
    key = "automation.restored"
    load = AsyncMock(return_value={key: [_failed_trace("restored", dt_util.utcnow())]})
    monkeypatch.setattr(hass.data[DATA_TRACE_STORE], "async_load", load)
    await _setup(hass)
    load.assert_awaited_once()
    assert key in hass.data[DATA_TRACE]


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
    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}")
    assert entity_id is not None, key
    return entity_id


@pytest.mark.parametrize("existing", [False, True])
async def test_restricted_sensors_preserve_registry_without_publishing_states(
    hass: HomeAssistant, existing: bool, hass_ws_client
) -> None:
    from homeassistant.auth.const import GROUP_ID_USER
    from homeassistant.util import dt as dt_util

    restricted = ("health_score", "automations_with_errors", "disabled_automations")
    registry = er.async_get(hass)
    entry = None
    existing_ids = {}
    if existing:
        entry = MockConfigEntry(
            domain=DOMAIN, data={}, options={"show_panel": False}, unique_id=DOMAIN
        )
        entry.add_to_hass(hass)
        for key in restricted:
            registered = registry.async_get_or_create(
                "sensor", DOMAIN, f"{entry.entry_id}_{key}", config_entry=entry,
                suggested_object_id=f"custom_{key}",
            )
            registry.async_update_entity(registered.entity_id, name=f"Custom {key}")
            existing_ids[key] = registered.entity_id

    hass.states.async_set("automation.disabled", "off", {"id": "disabled"})
    assert await async_setup_component(hass, "trace", {})
    _add_failed_trace(hass, "disabled", dt_util.utcnow())
    entry = await _setup(hass, entry)
    member = await hass.auth.async_create_user("Household", group_ids=[GROUP_ID_USER])
    token = await hass.auth.async_create_refresh_token(member, "http://localhost/")
    client = await hass_ws_client(hass, hass.auth.async_create_access_token(token))
    await client.send_json({"id": 1, "type": "get_states"})
    response = await client.receive_json()
    assert response["success"]
    states = {state["entity_id"]: state for state in response["result"]}
    for key in restricted:
        sensor_id = _sensor_entity_id(hass, entry, key)
        sensor = registry.async_get(sensor_id)
        assert sensor.unique_id == f"{entry.entry_id}_{key}"
        if existing:
            assert entry.options == {"show_panel": False}
            assert sensor_id == existing_ids[key]
            assert sensor.name == f"Custom {key}"
            assert sensor.disabled_by is None
            assert states[sensor_id]["state"] == "unavailable"
        else:
            assert sensor.disabled_by is er.RegistryEntryDisabler.INTEGRATION
            assert sensor_id not in states
    assert states[_sensor_entity_id(hass, entry, "total_automations")]["state"] == "1"
    await client.send_json({"id": 2, "type": f"{DOMAIN}/summary"})
    response = await client.receive_json()
    assert response["error"]["code"] == "unauthorized"
    await client.close()


async def test_count_sensors_service_and_event(hass: HomeAssistant) -> None:
    from datetime import timedelta

    from homeassistant.helpers import device_registry as dr
    from homeassistant.util import dt as dt_util

    now = dt_util.utcnow()
    hass.states.async_set("automation.fresh", "on", {"id": "fresh", "last_triggered": now - timedelta(hours=1)})
    hass.states.async_set("automation.old", "on", {"id": "old", "last_triggered": now - timedelta(days=40)})
    hass.states.async_set("automation.off", "off", {"id": "off", "last_triggered": None})
    hass.states.async_set("automation.broken", "unavailable", {})
    assert await async_setup_component(hass, "trace", {})
    _add_failed_trace(hass, "fresh", now - timedelta(hours=1))
    entry = await _setup(hass)
    expected = {"stale_automations": "1", "unavailable_automations": "1"}
    names = {"stale_automations": "Automations not triggered in 30 days",
             "unavailable_automations": "Unavailable automations"}
    for key, value in expected.items():
        state = hass.states.get(_sensor_entity_id(hass, entry, key))
        assert state is not None and state.state == value, (key, state)
        assert state.attributes["friendly_name"] == f"Automation Analyzer {names[key]}"
        assert "PRIVATE" not in repr(state.attributes)
    registry_entry = er.async_get(hass).async_get(_sensor_entity_id(hass, entry, "automations_with_errors"))
    assert registry_entry.translation_key == "automations_with_errors"
    device = dr.async_get(hass).async_get(registry_entry.device_id)
    assert device is not None and device.entry_type is dr.DeviceEntryType.SERVICE and device.sw_version == VERSION
    assert (DOMAIN, entry.entry_id) in device.identifiers

    events = []
    hass.bus.async_listen(f"{DOMAIN}_updated", events.append)
    response = await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, return_response=True)
    assert response == {"automations": 4, "not_triggered_30d": 1, "unavailable": 1}
    await hass.async_block_till_done()
    assert events == [], "unchanged counts fire no event"

    _add_failed_trace(hass, "old", now - timedelta(minutes=5))
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert events == [], "a trace-only change does not signal through the public event"

    hass.states.async_set("automation.fresh", "off", {"id": "fresh"})
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert events == [], "a disabled-count-only change does not signal through the public event"

    hass.states.async_set("automation.broken_again", "unavailable", {})
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert [event.data for event in events] == [
        {"automations": 5, "not_triggered_30d": 1, "unavailable": 2}
    ]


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


def _entity_id(hass: HomeAssistant, entry: MockConfigEntry, platform: str, key: str) -> str:
    from homeassistant.helpers import entity_registry as er

    entity_id = er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")
    assert entity_id is not None, (platform, key)
    return entity_id


async def _setup_with_automations(hass: HomeAssistant, *, error: bool, unavailable: bool) -> MockConfigEntry:
    from datetime import timedelta

    from homeassistant.util import dt as dt_util

    now = dt_util.utcnow()
    hass.states.async_set("automation.fresh", "on", {"id": "fresh", "friendly_name": "PRIVATE NAME", "last_triggered": now - timedelta(hours=1)})
    if unavailable:
        hass.states.async_set("automation.broken", "unavailable", {})
    if error:
        assert await async_setup_component(hass, "trace", {})
        _add_failed_trace(hass, "fresh", now - timedelta(hours=1))
    return await _setup(hass)


async def test_problem_binary_sensor_total_and_last_analysis(hass: HomeAssistant) -> None:
    from homeassistant.helpers import entity_registry as er
    from homeassistant.util import dt as dt_util

    before = dt_util.utcnow()
    entry = await _setup_with_automations(hass, error=True, unavailable=False)
    registry = er.async_get(hass)
    problem = hass.states.get(_entity_id(hass, entry, "binary_sensor", "automation_problems"))
    assert problem.state == "off", "a protected trace error does not set the flag"
    assert problem.attributes["device_class"] == "problem"
    assert problem.attributes["friendly_name"] == "Automation Analyzer Automation problems"
    assert "PRIVATE" not in repr(problem.attributes)
    total = hass.states.get(_entity_id(hass, entry, "sensor", "total_automations"))
    assert total.state == "1" and total.attributes["state_class"] == "measurement"
    last_id = _entity_id(hass, entry, "sensor", "last_analysis")
    last = hass.states.get(last_id)
    assert last.attributes["device_class"] == "timestamp"
    assert dt_util.parse_datetime(last.state) >= before.replace(microsecond=0)
    assert registry.async_get(last_id).entity_category == "diagnostic"
    assert registry.async_get(_entity_id(hass, entry, "button", "refresh")).entity_category == "config"
    for key in ("automations_with_errors", "stale_automations", "unavailable_automations", "disabled_automations"):
        assert registry.async_get(_entity_id(hass, entry, "sensor", key)).entity_category is None, key
    assert registry.async_get(problem.entity_id).translation_key == "automation_problems"


async def test_problem_binary_sensor_off_and_on_for_unavailable(hass: HomeAssistant) -> None:
    from datetime import timedelta

    from homeassistant.util import dt as dt_util

    entry = await _setup_with_automations(hass, error=False, unavailable=False)
    entity_id = _entity_id(hass, entry, "binary_sensor", "automation_problems")
    assert hass.states.get(entity_id).state == "off"
    # Not run in 30 days is information only and never a problem.
    hass.states.async_set("automation.old", "on", {"id": "old", "last_triggered": dt_util.utcnow() - timedelta(days=40)})
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(_entity_id(hass, entry, "sensor", "stale_automations")).state == "1"
    assert hass.states.get(entity_id).state == "off"
    hass.states.async_set("automation.broken", "unavailable", {})
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(entity_id).state == "on"


async def test_refresh_button_runs_the_action_as_the_presser(hass: HomeAssistant, hass_admin_user, hass_read_only_user) -> None:
    import pytest
    from homeassistant.core import Context
    from homeassistant.exceptions import Unauthorized
    from homeassistant.util import dt as dt_util

    entry = await _setup_with_automations(hass, error=False, unavailable=False)
    button = _entity_id(hass, entry, "button", "refresh")
    last_id = _entity_id(hass, entry, "sensor", "last_analysis")
    with pytest.raises(Unauthorized):
        await hass.services.async_call("button", "press", {"entity_id": button}, blocking=True,
                                       context=Context(user_id=hass_read_only_user.id))
    coordinator = entry.runtime_data.coordinator
    stamp = coordinator.last_analysis
    await hass.services.async_call("button", "press", {"entity_id": button}, blocking=True,
                                   context=Context(user_id=hass_admin_user.id))
    await hass.async_block_till_done()
    assert coordinator.last_analysis > stamp
    assert dt_util.parse_datetime(hass.states.get(last_id).state) >= stamp.replace(microsecond=0)


async def test_diagnostics_hold_counts_only(hass: HomeAssistant) -> None:
    from custom_components.ha_automation_analyzer.diagnostics import async_get_config_entry_diagnostics

    entry = await _setup_with_automations(hass, error=True, unavailable=True)
    result = await async_get_config_entry_diagnostics(hass, entry)
    assert result["version"] == VERSION
    assert result["counts"] == {"automations": 2, "not_triggered_30d": 0, "unavailable": 1}
    assert result["options"] == {"show_panel": True}
    assert result["last_update_success"] is True and isinstance(result["last_analysis"], str)
    text = repr(result)
    for secret in ("PRIVATE", "fresh", "broken", "automation.", entry.entry_id, "/"):
        assert secret not in text.replace(result["last_analysis"], ""), secret


async def test_static_card_path_is_cacheable_and_hash_versioned(hass: HomeAssistant) -> None:
    import hashlib
    from pathlib import Path
    from unittest.mock import patch

    from custom_components.ha_automation_analyzer import frontend as card

    assert await async_setup_component(hass, "http", {})
    seen = []
    original = hass.http.async_register_static_paths

    async def capture(configs):
        seen.extend(configs)
        return await original(configs)

    with patch.object(hass.http, "async_register_static_paths", capture):
        await _setup(hass)
    ours = [(item.url_path, item.cache_headers) for item in seen if item.url_path.startswith("/ha_automation_analyzer")]
    assert ours == [("/ha_automation_analyzer", True)]
    bundle = Path(card.__file__).parent / "www" / "ha-automation-analyzer.js"
    digest = hashlib.sha256(bundle.read_bytes()).hexdigest()[:12]
    assert card.versioned_card_url() == f"{CARD_URL}?v={VERSION}&h={digest}"
    panel = hass.data[frontend.DATA_PANELS][PANEL_URL_PATH]
    assert panel.config["_panel_custom"]["module_url"] == card.versioned_card_url()

@pytest.mark.parametrize("key", ["health_score", "disabled_automations", "automations_with_errors"])
async def test_independent_restricted_sensor_opt_in(hass: HomeAssistant, key: str) -> None:
    from homeassistant.util import dt as dt_util

    hass.states.async_set("automation.fixture", "off", {"id": "fixture"})
    assert await async_setup_component(hass, "trace", {})
    _add_failed_trace(hass, "fixture", dt_util.utcnow())
    entry = await _setup(hass)
    ids = {k: _sensor_entity_id(hass, entry, k) for k in
           ("health_score", "disabled_automations", "automations_with_errors")}
    hass.config_entries.async_update_entry(entry, options={f"expose_{key}": True})
    await hass.async_block_till_done()
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    for sensor_key, entity_id in ids.items():
        state = hass.states.get(entity_id)
        if sensor_key == key:
            assert state is not None and state.state not in ("unavailable", "unknown")
        else:
            assert state is None or state.state == "unavailable"
    hass.config_entries.async_update_entry(entry, options={})
    await hass.async_block_till_done()
    assert _sensor_entity_id(hass, entry, key) == ids[key]
    state = hass.states.get(ids[key])
    assert state is None or state.state == "unavailable"

async def test_all_restricted_options_update_and_survive_reload(hass: HomeAssistant, hass_ws_client) -> None:
    from homeassistant.auth.const import GROUP_ID_USER
    from homeassistant.util import dt as dt_util

    from custom_components.ha_automation_analyzer.const import RESTRICTED_OPTIONS
    from custom_components.ha_automation_analyzer.diagnostics import async_get_config_entry_diagnostics

    hass.states.async_set("automation.fixture", "off", {"id": "fixture"})
    assert await async_setup_component(hass, "trace", {})
    _add_failed_trace(hass, "fixture", dt_util.utcnow())
    entry = await _setup(hass)
    ids = {key: _sensor_entity_id(hass, entry, key) for key in RESTRICTED_OPTIONS}
    options = {option: True for option in RESTRICTED_OPTIONS.values()}
    hass.config_entries.async_update_entry(entry, options=options)
    await hass.async_block_till_done()
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    initial = {key: hass.states.get(entity_id).state for key, entity_id in ids.items()}
    assert initial == {"health_score": "60", "disabled_automations": "1", "automations_with_errors": "1"}
    member = await hass.auth.async_create_user("Household", group_ids=[GROUP_ID_USER])
    token = await hass.auth.async_create_refresh_token(member, "http://localhost/")
    client = await hass_ws_client(hass, hass.auth.async_create_access_token(token))
    await client.send_json({"id": 1, "type": "get_states"})
    states = {state["entity_id"]: state for state in (await client.receive_json())["result"]}
    assert all(states[ids[key]]["state"] == value for key, value in initial.items())
    hass.states.async_set("automation.fixture", "on", {"id": "fixture"})
    hass.states.async_set("automation.second", "on", {"id": "second"})
    _add_failed_trace(hass, "second", dt_util.utcnow())
    response = await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, return_response=True)
    await hass.async_block_till_done()
    assert response == {"automations": 2, "not_triggered_30d": 2, "unavailable": 0}
    assert hass.states.get(ids["disabled_automations"]).state == "0"
    assert hass.states.get(ids["automations_with_errors"]).state == "2"
    assert hass.states.get(ids["health_score"]).state != initial["health_score"]
    assert set((await async_get_config_entry_diagnostics(hass, entry))["counts"]) == set(response)
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert all(_sensor_entity_id(hass, entry, key) == entity_id for key, entity_id in ids.items())
    assert all(hass.states.get(entity_id).state not in ("unavailable", "unknown") for entity_id in ids.values())
    await client.close()

@pytest.mark.parametrize("legacy", [False, True])
async def test_error_opt_in_controls_existing_problem_flag(hass: HomeAssistant, legacy: bool) -> None:
    from homeassistant.util import dt as dt_util

    entry = MockConfigEntry(domain=DOMAIN, data={}, options={"show_panel": False}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    registry = er.async_get(hass)
    if legacy:
        registry.async_get_or_create("binary_sensor", DOMAIN, f"{entry.entry_id}_automation_problems", config_entry=entry)
        registry.async_get_or_create("sensor", DOMAIN, f"{entry.entry_id}_automations_with_errors", config_entry=entry)
    hass.states.async_set("automation.fixture", "on", {"id": "fixture", "last_triggered": dt_util.utcnow()})
    assert await async_setup_component(hass, "trace", {})
    _add_failed_trace(hass, "fixture", dt_util.utcnow())
    await _setup(hass, entry)
    problem = _entity_id(hass, entry, "binary_sensor", "automation_problems")
    assert hass.states.get(problem).state == "off"
    hass.config_entries.async_update_entry(entry, options={"expose_automations_with_errors": True})
    await hass.async_block_till_done()
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(problem).state == "on"
    hass.config_entries.async_update_entry(entry, options={})
    await hass.async_block_till_done()
    assert hass.states.get(problem).state == "off"
    hass.states.async_set("automation.unavailable", "unavailable")
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(problem).state == "on"
    assert len(er.async_entries_for_config_entry(registry, entry.entry_id)) == 9

async def test_opt_in_does_not_override_user_disabled_entity(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    registry = er.async_get(hass)
    entity_id = _sensor_entity_id(hass, entry, "automations_with_errors")
    registry.async_update_entity(entity_id, disabled_by=er.RegistryEntryDisabler.USER)
    hass.config_entries.async_update_entry(entry, options={"expose_automations_with_errors": True})
    await hass.async_block_till_done()
    assert registry.async_get(entity_id).disabled_by is er.RegistryEntryDisabler.USER
    assert hass.states.get(entity_id) is None


async def test_failed_platform_unload_keeps_card_and_panel(hass: HomeAssistant, monkeypatch) -> None:
    entry = await _setup(hass)
    receipt = entry.runtime_data.frontend
    assert receipt is not None
    panel = hass.data[frontend.DATA_PANELS][PANEL_URL_PATH]

    async def _fail(*_args, **_kwargs) -> bool:
        return False

    monkeypatch.setattr(hass.config_entries, "async_unload_platforms", _fail)
    assert not await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.runtime_data.frontend is receipt and not receipt.get("closed")
    assert hass.data[frontend.DATA_PANELS][PANEL_URL_PATH] is panel
    urls = [item["url"] for item in hass.data["lovelace"].resources.async_items()]
    assert len(urls) == 1 and urls[0].startswith(CARD_URL), urls

    # The entry is still loaded: stop what it keeps running, as the next unload would.
    from custom_components.ha_automation_analyzer import frontend as card_frontend

    await entry.runtime_data.coordinator.async_shutdown()
    await card_frontend.async_unregister(hass, receipt)
    await hass.async_block_till_done()
