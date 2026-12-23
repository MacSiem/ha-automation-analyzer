"""5.3.6: the entities and the notifications for every state of the traces.

The states and the expected values are the table shared with the card:
tests/fixtures/run-evidence.json.
"""

from __future__ import annotations

import asyncio
from datetime import timedelta
import json
from pathlib import Path

from homeassistant.components import persistent_notification
from homeassistant.components.trace import async_store_trace
from homeassistant.components.trace.models import RestoredTrace
from homeassistant.components.trace.util import async_list_traces
from homeassistant.core import Context
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer import notifications, summary, traces
from custom_components.ha_automation_analyzer.const import DOMAIN

ROWS = json.loads((Path(__file__).parents[1] / "tests/fixtures/run-evidence.json").read_text(encoding="utf-8"))["rows"]
SHARED = {"expose_health_score": True, "expose_automations_with_errors": True}
PHONE = {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]}
STOP = {"action/0": [{"path": "action/0", "result": {"stop": "bad", "error": True}}]}


def _store(hass, item_id, run_id, run, stored=5) -> None:
    start = dt_util.utcnow() - timedelta(hours=run["hours"], milliseconds=1)
    running = run.get("running", False)
    short = {
        "last_step": None, "domain": "automation", "item_id": item_id, "run_id": run_id,
        "state": "running" if running else "stopped", "script_execution": run["execution"],
        "timestamp": {"start": start.isoformat(), "finish": None if running else (start + timedelta(milliseconds=21)).isoformat()},
        **{key: run[key] for key in ("error", "not_triggered") if key in run}}
    async_store_trace(hass, RestoredTrace({"short_dict": short, "extended_dict": {
        **short, "trace": STOP if run.get("stop_error") else {}, "context": Context().as_dict()}}), stored)


def _automation(hass, name, *, state="on", item_id=True, ran=None) -> None:
    hass.states.async_set(f"automation.{name}", state, {
        **({"id": name} if item_id else {}), "friendly_name": name,
        "last_triggered": None if ran is None else dt_util.utcnow() - timedelta(hours=ran)})


async def _setup(hass, options) -> MockConfigEntry:
    for component in ("http", "lovelace"):
        assert await async_setup_component(hass, component, {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


async def _analyze(hass) -> None:
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done(wait_background_tasks=True)


def _phone(hass) -> list:
    calls = []

    async def handler(call) -> None:
        calls.append(call)

    hass.services.async_register("notify", "mobile_app_admin", handler)
    return calls


def _on_screen(hass) -> bool:
    return notifications.NOTIFICATION_ID in persistent_notification._async_get_or_create_notifications(hass)


@pytest.mark.parametrize("row", ROWS, ids=[row["name"] for row in ROWS])
async def test_entities_and_notifications_follow_the_table(hass, monkeypatch, row) -> None:
    assert await async_setup_component(hass, "trace", {})
    monkeypatch.setattr(summary, "MAX_RUNS", row.get("limit", summary.MAX_RUNS))
    calls = _phone(hass)
    for name, item in row["automations"].items():
        for index, run in enumerate(item["traces"]):
            _store(hass, name if item["id"] else "None", f"{name}{index}", run)
        _automation(hass, name, state=item["state"], item_id=item["id"], ran=item["ran"])
    entry = await _setup(hass, {**SHARED, **PHONE})
    registry = er.async_get(hass)
    values = [hass.states.get(registry.async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")).state for platform, key in (
        ("sensor", "health_score"), ("sensor", "automations_with_errors"), ("binary_sensor", "automation_problems"))]
    expected = row["entities"]
    assert values == [expected["score"], expected["errors"], expected["problem"]]
    assert _on_screen(hass) is bool(expected["notify"])
    assert len(calls) == bool(expected["notify"])
    for name in expected["notify"]:
        assert f"- {name} —" in calls[0].data["message"]


async def test_a_run_that_ended_early_is_opened_once_and_others_may_go_on(hass, monkeypatch) -> None:
    assert await async_setup_component(hass, "trace", {})
    for index in range(250):
        _store(hass, "a", f"r{index}", {"hours": 1, "execution": "aborted", "stop_error": index % 2 == 0}, stored=1000)
    rows = await async_list_traces(hass, "automation", None)
    opened, turns = [], []
    real = traces.async_get_trace

    async def counted(hass_, key, run_id):
        opened.append(run_id)
        return await real(hass_, key, run_id)

    async def others() -> None:
        while True:
            turns.append(len(opened))
            await asyncio.sleep(0)

    monkeypatch.setattr(traces, "async_get_trace", counted)
    task = asyncio.create_task(others())
    marked = await traces.async_mark_stop_errors(hass, rows)
    task.cancel()
    assert sum(row["script_execution"] == "error" for row in marked) == 125
    assert len(opened) == 250 and len({turn for turn in turns if 0 < turn < 250}) >= 2, turns
    assert await traces.async_mark_stop_errors(hass, rows) == marked
    assert len(opened) == 250, "a finished run is not opened again"
    await traces.async_mark_stop_errors(hass, rows[:1])
    assert len(hass.data[traces.OPENED]) == 1, "runs Home Assistant dropped are forgotten"


async def test_an_announced_error_is_not_called_solved_when_the_traces_are_lost(hass, freezer) -> None:
    assert await async_setup_component(hass, "trace", {})
    _store(hass, "a", "bad", {"hours": 1, "execution": "error"})
    _automation(hass, "a", ran=1)
    await _setup(hass, {})
    assert _on_screen(hass)
    hass.data["trace"].pop("automation.a")  # as after a sudden stop
    await _analyze(hass)
    assert _on_screen(hass), "not known is not solved"
    # Runs often and never leaves a trace: the notification does not stay for ever.
    freezer.tick(timedelta(hours=23))
    _automation(hass, "a", ran=0)
    await _analyze(hass)
    assert _on_screen(hass)
    freezer.tick(timedelta(hours=2))
    _automation(hass, "a", ran=0)
    await _analyze(hass)
    assert not _on_screen(hass)
    await _analyze(hass)
    assert not _on_screen(hass)


async def test_an_announced_error_is_solved_by_a_later_good_run(hass) -> None:
    assert await async_setup_component(hass, "trace", {})
    _store(hass, "a", "bad", {"hours": 1, "execution": "error"})
    _automation(hass, "a", ran=1)
    await _setup(hass, {})
    hass.data["trace"].pop("automation.a")
    _store(hass, "a", "good", {"hours": 0, "execution": "finished"})
    _automation(hass, "a", ran=0)
    await _analyze(hass)
    assert not _on_screen(hass)


@pytest.mark.parametrize(("hours", "solved", "sent"), [(23, False, 1), (25, False, 0), (1, True, 0)],
                         ids=["within 24 hours", "too old", "solved meanwhile"])
async def test_a_waiting_phone_message_expires(hass, hass_storage, monkeypatch, freezer, hours, solved, sent) -> None:
    calls = _phone(hass)
    _automation(hass, "a", state="unavailable")

    async def ended(*_args) -> None:
        await asyncio.Event().wait()

    with monkeypatch.context() as patched:
        patched.setattr(notifications, "_async_send", ended)
        entry = await _setup_without_wait(hass, PHONE)
    assert calls == [] and len(hass_storage[notifications.STORE_KEY]["data"]["pending"]) == 1
    assert await hass.config_entries.async_unload(entry.entry_id)
    for task in [task for task in asyncio.all_tasks() if task.get_name() == f"{DOMAIN}_notify"]:
        task.cancel()
    await hass.async_block_till_done()
    for key in (notifications.SHOWN, notifications.SENDING, notifications.NOTIFIER):
        hass.data.pop(key, None)
    freezer.tick(timedelta(hours=hours))
    if solved:
        _automation(hass, "a")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    await _analyze(hass)
    assert len(calls) == sent
    assert "pending" not in hass_storage[notifications.STORE_KEY]["data"]


async def _setup_without_wait(hass, options) -> MockConfigEntry:
    for component in ("http", "lovelace", "trace"):
        assert await async_setup_component(hass, component, {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
