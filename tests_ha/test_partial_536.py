"""5.3.6: automations without an id, failed stops, renamed entities and a restart before sending.

Real automations, traces, entity registry and Store of Home Assistant.
"""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

from homeassistant.components import persistent_notification
from homeassistant.helpers import entity_registry as er, storage
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer import frontend, notifications
from custom_components.ha_automation_analyzer.const import DOMAIN

KEY = notifications.STORE_KEY
SHARED = {"expose_health_score": True, "expose_automations_with_errors": True}
PHONE = {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]}
GO = [{"platform": "event", "event_type": "go"}]
FINE, STOP = [{"event": "done"}], [{"stop": "bad", "error": True}]


def _automation(alias, action=FINE, item_id=None):
    return {"alias": alias, "trigger": GO, "action": action, **({"id": item_id} if item_id else {})}


async def _setup(hass, automations=(), options=None) -> MockConfigEntry:
    for component in ("http", "lovelace", "trace"):
        assert await async_setup_component(hass, component, {})
    if automations:
        assert await async_setup_component(hass, "automation", {"automation": list(automations)})
        await hass.async_block_till_done()
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options or {}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _run(hass) -> None:
    hass.bus.async_fire("go")
    await hass.async_block_till_done()
    await _analyze(hass)


async def _analyze(hass) -> None:
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done(wait_background_tasks=True)


def _state(hass, entry, platform, key) -> str:
    return hass.states.get(er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")).state


def _values(hass, entry) -> tuple[str, str, str]:
    return (_state(hass, entry, "sensor", "health_score"), _state(hass, entry, "sensor", "automations_with_errors"),
            _state(hass, entry, "binary_sensor", "automation_problems"))


async def _turn_off(hass) -> None:
    for state in hass.states.async_all("automation"):
        if state.state == "on":
            await hass.services.async_call("automation", "turn_off", {"entity_id": state.entity_id}, blocking=True)


@pytest.mark.parametrize(("automations", "expected"), [
    ([_automation("One"), _automation("Two")], ("unknown", "unknown", "unknown")),
    ([_automation("One"), _automation("Own", item_id="own")], ("unknown", "unknown", "unknown")),
    ([_automation("One"), _automation("Bad", STOP, "bad")], ("unknown", "1", "on")),
    ([_automation("Own", item_id="own")], ("100", "0", "off")),
], ids=["all without id", "mixed", "mixed with an error", "all with id"])
async def test_automations_without_an_id_are_never_reported_as_fine(hass, automations, expected) -> None:
    entry = await _setup(hass, automations, SHARED)
    await _run(hass)
    assert _values(hass, entry) == expected
    await _turn_off(hass)


async def test_stop_with_error_is_a_failed_run_and_other_stops_are_not(hass, hass_ws_client) -> None:
    not_met = [{"condition": "template", "value_template": "{{ false }}"}, {"event": "x"}]
    entry = await _setup(hass, [
        _automation("Bad", STOP, "bad"), _automation("Fine", [{"stop": "done"}], "fine"), _automation("Not met", not_met, "not_met"),
        _automation("Nested", [{"if": "{{ true }}", "then": STOP}], "nested"), _automation("No id", STOP)], SHARED)
    await _run(hass)
    assert _state(hass, entry, "sensor", "automations_with_errors") == "2"
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/summary"})
    result = (await client.receive_json())["result"]
    assert {key: row["error_count"] for key, row in result["by_automation"].items()} == {
        "bad": 1, "fine": 0, "not_met": 0, "nested": 1}
    # The rows of Home Assistant itself stay as they were.
    await client.send_json_auto_id({"type": "trace/list", "domain": "automation", "item_id": "bad"})
    assert [row["script_execution"] for row in (await client.receive_json())["result"]] == ["aborted"]
    await _turn_off(hass)


def _phone(hass, gate: asyncio.Event | None = None) -> list:
    calls = []

    async def handler(call) -> None:
        calls.append(call)
        if gate is not None:
            await gate.wait()

    hass.services.async_register("notify", "mobile_app_admin", handler)
    return calls


@pytest.mark.parametrize("memory", ["5.3.6", "5.3.5"])
async def test_a_renamed_entity_is_not_a_new_problem(hass, hass_storage, memory) -> None:
    calls = _phone(hass)
    registry = er.async_get(hass)
    porch = registry.async_get_or_create("automation", "automation", "porch", suggested_object_id="porch")
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
    if memory == "5.3.5":
        hass_storage[KEY] = {"version": 1, "minor_version": 1, "key": KEY,
                             "data": {"version": 1, "announced": ["unavailable:automation.porch"]}}
    entry = await _setup(hass, options=PHONE)
    await _analyze(hass)
    assert len(calls) == (0 if memory == "5.3.5" else 1), "the memory of 5.3.5 is used"
    before = persistent_notification._async_get_or_create_notifications(hass)[notifications.NOTIFICATION_ID]

    def rename(entity_id) -> None:
        old = registry.entities.get_entry(porch.id).entity_id
        registry.async_update_entity(old, new_entity_id=entity_id)
        hass.states.async_remove(old)
        hass.states.async_set(entity_id, "unavailable", {"id": "porch"})

    rename("automation.front_door")
    await _analyze(hass)
    assert len(calls) == (0 if memory == "5.3.5" else 1)
    # Renamed while the integration was not running.
    assert await hass.config_entries.async_unload(entry.entry_id)
    rename("automation.garden")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await _analyze(hass)
    assert len(calls) == (0 if memory == "5.3.5" else 1)
    after = persistent_notification._async_get_or_create_notifications(hass)[notifications.NOTIFICATION_ID]
    assert after["created_at"] == before["created_at"], "nothing was announced again"
    # 5.3.5 reads the same keys after a downgrade.
    assert hass_storage[KEY]["data"] == {
        "version": 1, "announced": ["unavailable:automation.garden"], "ids": {"automation.garden": porch.id}}


async def test_names_exchanged_between_two_entities_stay_apart(hass) -> None:
    registry = er.async_get(hass)
    for name in ("porch", "gate"):
        registry.async_get_or_create("automation", "automation", name, suggested_object_id=name)
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
    hass.states.async_set("automation.gate", "on", {"id": "gate"})
    entry = await _setup(hass, options=PHONE)
    calls = _phone(hass)
    for name in ("porch", "gate"):
        hass.states.async_remove(f"automation.{name}")
    registry.async_update_entity("automation.gate", new_entity_id="automation.other")
    registry.async_update_entity("automation.porch", new_entity_id="automation.gate")
    registry.async_update_entity("automation.other", new_entity_id="automation.porch")
    hass.states.async_set("automation.gate", "unavailable", {"id": "porch"})
    hass.states.async_set("automation.porch", "on", {"id": "gate"})
    await _analyze(hass)
    assert calls == []
    assert entry.runtime_data.coordinator.notifier.announced == ["unavailable:automation.gate"]


async def _as_after_a_restart(hass, entry, phone_later=False) -> list:
    """The process ended: background sends are gone and nothing in memory is left."""
    assert await hass.config_entries.async_unload(entry.entry_id)
    for task in [task for task in asyncio.all_tasks() if task.get_name() == f"{DOMAIN}_notify"]:
        task.cancel()
    await hass.async_block_till_done()
    for key in ("SHOWN", "SENDING", "NOTIFIER"):
        hass.data.pop(getattr(notifications, key, None), None)
    persistent_notification._async_get_or_create_notifications(hass).clear()
    if phone_later:
        hass.services.async_remove("notify", "mobile_app_admin")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    calls = _phone(hass) if phone_later else []
    await _analyze(hass)
    return calls


@pytest.mark.parametrize("phone_later", [False, True])
async def test_a_restart_before_sending_does_not_lose_the_message(hass, hass_storage, monkeypatch, phone_later) -> None:
    calls = _phone(hass)
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})

    async def ended(*_args) -> None:
        await asyncio.Event().wait()

    with monkeypatch.context() as patched:
        patched.setattr(notifications, "_async_send", ended)
        entry = await _setup(hass, options=PHONE)
    assert calls == [] and hass_storage[KEY]["data"]["announced"] == ["unavailable:automation.porch"]
    calls += await _as_after_a_restart(hass, entry, phone_later)
    assert [call.data["message"].count("Porch") for call in calls] == [1], "sent once after the restart"
    assert hass_storage[KEY]["data"] == {"version": 1, "announced": ["unavailable:automation.porch"]}
    await _as_after_a_restart(hass, entry)
    assert len(calls) == 1


async def test_a_reload_while_sending_does_not_send_twice(hass, hass_storage) -> None:
    gate = asyncio.Event()
    calls = _phone(hass, gate)
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
    entry = await _setup(hass, options=PHONE)
    assert len(calls) == 1 and len(hass_storage[KEY]["data"]["pending"]) == 1
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    assert len(calls) == 1
    gate.set()
    await _analyze(hass)
    assert len(calls) == 1 and "pending" not in hass_storage[KEY]["data"]


@pytest.fixture
def real_storage(hass, tmp_path, monkeypatch) -> Path:
    folder = tmp_path / ".storage"
    folder.mkdir()
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    return folder


async def test_removal_takes_the_copies_of_damaged_files_too(hass, real_storage) -> None:
    entry = await _setup(hass)
    keep = real_storage / f"{KEY}_other.corrupt.2026"
    copies = [real_storage / f"{key}.corrupt.2026-12-01T10:00:00+00:00" for key in (KEY, frontend.OWNERSHIP_KEY)]
    for file in (keep, *copies):
        file.write_text("{broken")
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert keep.exists() and [file.name for file in copies if file.exists()] == []
