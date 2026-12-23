"""5.3.5 (V1/V2): problem notifications out of the box and the notify-service repair."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.components import persistent_notification
from homeassistant.components.trace import async_store_trace
from homeassistant.components.trace.models import RestoredTrace
from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer import notifications
from custom_components.ha_automation_analyzer.const import DOMAIN

NOTIFICATION = notifications.NOTIFICATION_ID
ISSUE = notifications.ISSUE_NOTIFY_SERVICE_MISSING


def _shown(hass: HomeAssistant) -> dict:
    return persistent_notification._async_get_or_create_notifications(hass)


def _failed(hass: HomeAssistant, item_id: str, hours: float = 1) -> None:
    started = dt_util.utcnow() - timedelta(hours=hours)
    short = {
        "domain": "automation", "item_id": item_id, "run_id": f"run-{item_id}-{hours}",
        "state": "stopped", "script_execution": "error",
        "timestamp": {"start": started.isoformat(), "finish": None},
    }
    async_store_trace(hass, RestoredTrace({"short_dict": short, "extended_dict": {**short, "context": Context().as_dict()}}), stored_traces=5)


async def _setup(hass: HomeAssistant, options: dict | None = None) -> MockConfigEntry:
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "lovelace", {})
    assert await async_setup_component(hass, "trace", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options or {}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _analyze(hass: HomeAssistant) -> None:
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()


def _phone(hass: HomeAssistant, name: str, fail: bool = False) -> list[ServiceCall]:
    calls: list[ServiceCall] = []

    async def handler(call: ServiceCall) -> None:
        calls.append(call)
        if fail:
            raise RuntimeError("phone offline")

    hass.services.async_register("notify", name, handler)
    return calls


async def test_new_problems_create_one_notification_without_repeats(hass: HomeAssistant, hass_storage) -> None:
    hass.states.async_set("automation.hall", "on", {"id": "hall", "friendly_name": "Hall light"})
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})
    hass.states.async_set("automation.quiet", "on", {"id": "quiet", "friendly_name": "Quiet"})
    assert await async_setup_component(hass, "trace", {})
    _failed(hass, "hall")
    entry = await _setup(hass)

    # Out of the box: on, errors and unavailable automations, one notification with a fixed ID.
    shown = _shown(hass)
    assert list(shown) == [NOTIFICATION]
    message = shown[NOTIFICATION]["message"]
    assert shown[NOTIFICATION]["title"] == "Automation Analyzer: 2 automations with a new problem"
    # Every HA user sees it: counts and what to do, never automation names.
    assert "2 automations have a new problem (1 with a failed run in the last 24 hours, 1 unavailable)" in message
    for name in ("Hall light", "Porch", "Quiet", "automation."):
        assert name not in message, name
    assert "What to do: an administrator opens Automation Analyzer in the sidebar" in message
    assert hass_storage[notifications.STORE_KEY]["data"] == {
        "version": 1, "announced": ["error:automation.hall", "unavailable:automation.porch"]}

    # The same problems are not announced again, also not after a restart (reload).
    persistent_notification.async_dismiss(hass, NOTIFICATION)
    await _analyze(hass)
    assert NOTIFICATION not in _shown(hass)
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await _analyze(hass)
    assert NOTIFICATION not in _shown(hass)

    # A new automation with a problem is announced on its own.
    hass.states.async_set("automation.quiet", "unavailable", {"id": "quiet", "friendly_name": "Quiet"})
    await _analyze(hass)
    shown = _shown(hass)[NOTIFICATION]
    assert shown["title"] == "Automation Analyzer: 1 automation with a new problem"
    assert "(0 with a failed run in the last 24 hours, 1 unavailable)" in shown["message"]
    assert "Quiet" not in shown["message"] and "Porch" not in shown["message"]
    assert "3 automations have a problem now" in shown["message"]


async def test_phone_lists_at_most_five_names_and_ha_none(hass: HomeAssistant) -> None:
    phone = _phone(hass, "mobile_app_admin")
    for index in range(7):
        hass.states.async_set(f"automation.a{index}", "unavailable", {"id": f"a{index}", "friendly_name": f"Rule {index}"})
    await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]})
    text = phone[0].data["message"]
    assert [f"Rule {index}" in text for index in range(7)] == [True] * 5 + [False] * 2
    assert "… and 2 more" in text
    assert "Rule" not in _shown(hass)[NOTIFICATION]["message"]
    assert "7 automations have a new problem" in _shown(hass)[NOTIFICATION]["message"]


async def test_notification_disappears_when_no_problem_remains(hass: HomeAssistant, hass_storage) -> None:
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})
    await _setup(hass)
    assert NOTIFICATION in _shown(hass)
    hass.states.async_set("automation.porch", "on", {"id": "porch", "friendly_name": "Porch"})
    await _analyze(hass)
    assert NOTIFICATION not in _shown(hass)
    assert hass_storage[notifications.STORE_KEY]["data"]["announced"] == []
    # Back again: announced again.
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})
    await _analyze(hass)
    assert NOTIFICATION in _shown(hass)


def _three_unavailable(hass: HomeAssistant) -> None:
    for item in ("porch", "hall", "door"):
        hass.states.async_set(f"automation.{item}", "unavailable", {"id": item, "friendly_name": item.title()})


async def test_fewer_problems_rewrite_the_notification_quietly(hass: HomeAssistant, hass_storage) -> None:
    phone = _phone(hass, "mobile_app_admin")
    _three_unavailable(hass)
    await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]})
    assert _shown(hass)[NOTIFICATION]["title"] == "Automation Analyzer: 3 automations with a new problem"
    assert len(phone) == 1
    hass.states.async_set("automation.door", "on", {"id": "door", "friendly_name": "Door"})
    await _analyze(hass)
    shown = _shown(hass)[NOTIFICATION]
    assert shown["title"] == "Automation Analyzer: 2 automations with a problem"
    assert "2 automations have a problem now (0 with a failed run in the last 24 hours, 2 unavailable)" in shown["message"]
    assert "Porch" not in shown["message"] and "Hall" not in shown["message"]
    assert len(phone) == 1, "fewer problems are not sent to phones"
    # The same problems again: the notification is not written again.
    created = shown["created_at"]
    await _analyze(hass)
    assert _shown(hass)[NOTIFICATION]["created_at"] == created and len(phone) == 1
    # A notification the user dismissed is not shown again when the list shrinks.
    persistent_notification.async_dismiss(hass, NOTIFICATION)
    hass.states.async_set("automation.hall", "on", {"id": "hall", "friendly_name": "Hall"})
    await _analyze(hass)
    assert NOTIFICATION not in _shown(hass) and len(phone) == 1


async def test_a_reload_corrects_the_notification_shown_before(hass: HomeAssistant, hass_storage) -> None:
    phone = _phone(hass, "mobile_app_admin")
    _three_unavailable(hass)
    entry = await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]})
    announced = dict(_shown(hass)[NOTIFICATION])
    # The same problems after a reload: nothing sent, the notification is unchanged.
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await _analyze(hass)
    assert _shown(hass)[NOTIFICATION] == announced and len(phone) == 1
    # Solved while the integration reloads: the new run corrects the old notification.
    hass.states.async_set("automation.door", "on", {"id": "door", "friendly_name": "Door"})
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert _shown(hass)[NOTIFICATION]["title"] == "Automation Analyzer: 2 automations with a problem"
    assert len(phone) == 1
    # Nothing left after a reload: the notification is removed.
    for item in ("porch", "hall"):
        hass.states.async_set(f"automation.{item}", "on", {"id": item, "friendly_name": item.title()})
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert NOTIFICATION not in _shown(hass) and len(phone) == 1


async def test_polish_text_for_fewer_problems(hass: HomeAssistant) -> None:
    hass.config.language = "pl"
    _three_unavailable(hass)
    await _setup(hass)
    hass.states.async_set("automation.door", "on", {"id": "door", "friendly_name": "Door"})
    await _analyze(hass)
    shown = _shown(hass)[NOTIFICATION]
    assert shown["title"] == "Automation Analyzer: automatyzacje z problemem (2)"
    assert "Automatyzacje z problemem teraz: 2" in shown["message"] and "niedostępne: 2" in shown["message"]


async def test_unreadable_traces_neither_announce_nor_resolve(hass: HomeAssistant, monkeypatch) -> None:
    hass.states.async_set("automation.hall", "on", {"id": "hall", "friendly_name": "Hall light"})
    assert await async_setup_component(hass, "trace", {})
    _failed(hass, "hall")
    await _setup(hass)
    assert NOTIFICATION in _shown(hass)

    async def broken(*_args, **_kwargs):
        raise RuntimeError("trace store busy")

    monkeypatch.setattr("custom_components.ha_automation_analyzer.coordinator.async_list_traces", broken)
    await _analyze(hass)
    assert NOTIFICATION in _shown(hass), "an unknown error state does not resolve the notification"
    persistent_notification.async_dismiss(hass, NOTIFICATION)
    monkeypatch.undo()
    await _analyze(hass)
    assert NOTIFICATION not in _shown(hass), "the same failed run is not announced twice"


async def test_turned_off_nothing_is_sent_or_remembered(hass: HomeAssistant, hass_storage) -> None:
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})
    entry = await _setup(hass, {notifications.CONF_NOTIFY_PROBLEMS: False})
    assert NOTIFICATION not in _shown(hass)
    assert hass_storage.get(notifications.STORE_KEY, {}).get("data", {}).get("announced", []) == []
    hass.config_entries.async_update_entry(entry, options={notifications.CONF_NOTIFY_PROBLEMS: True})
    await hass.async_block_till_done()
    assert NOTIFICATION in _shown(hass), "turning it on announces what is open then"


async def test_polish_text(hass: HomeAssistant) -> None:
    hass.config.language = "pl"
    phone = _phone(hass, "mobile_app_pl")
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Ganek"})
    await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_pl"]})
    assert "- Ganek — niedostępna" in phone[0].data["message"]
    assert "Co zrobić: otwórz automatyzację" in phone[0].data["message"]
    shown = _shown(hass)[NOTIFICATION]
    assert shown["title"] == "Automation Analyzer: nowy problem w automatyzacjach (1)"
    assert "Ganek" not in shown["message"]
    assert "niedostępne: 1" in shown["message"]
    assert "Co zrobić: administrator otwiera Automation Analyzer w pasku bocznym" in shown["message"]


async def test_notify_services_missing_and_failing_are_skipped_with_a_repair(hass: HomeAssistant, caplog) -> None:
    good = _phone(hass, "mobile_app_good")
    _phone(hass, "mobile_app_broken", fail=True)
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})
    entry = await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_broken", "mobile_app_gone", "mobile_app_good"]})
    await hass.async_block_till_done(wait_background_tasks=True)
    assert NOTIFICATION in _shown(hass)
    assert len(good) == 1 and good[0].data["title"].startswith("Automation Analyzer:")
    # Names only reach the phones the administrator chose.
    assert "- Porch — unavailable" in good[0].data["message"]
    assert "Porch" not in _shown(hass)[NOTIFICATION]["message"]
    assert "notify.mobile_app_gone is not available; skipped" in caplog.text
    assert "could not send to notify.mobile_app_broken" in caplog.text
    issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE)
    assert issue is not None and issue.translation_key == ISSUE and issue.is_fixable is False
    assert issue.translation_placeholders == {"count": "1"}
    # Fixed in the options: the repair goes away after the next analysis.
    hass.config_entries.async_update_entry(entry, options={notifications.CONF_NOTIFY_SERVICES: ["mobile_app_good"]})
    await hass.async_block_till_done()
    await _analyze(hass)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None


async def test_options_flow_defaults_choices_and_test_notification(hass: HomeAssistant) -> None:
    calls = _phone(hass, "mobile_app_good")
    entry = await _setup(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    schema = {str(key): key for key in result["data_schema"].schema}
    assert schema[notifications.CONF_NOTIFY_PROBLEMS].default() is True
    assert schema[notifications.CONF_SEND_TEST].default() is False
    assert notifications.CONF_NOTIFY_SERVICES in schema
    result = await hass.config_entries.options.async_configure(result["flow_id"], {
        "show_panel": True, notifications.CONF_NOTIFY_PROBLEMS: True,
        notifications.CONF_NOTIFY_SERVICES: ["mobile_app_good"], notifications.CONF_SEND_TEST: True,
    })
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert notifications.CONF_SEND_TEST not in entry.options, "the test checkbox is an action, not a setting"
    assert entry.options[notifications.CONF_NOTIFY_SERVICES] == ["mobile_app_good"]
    assert _shown(hass)[notifications.TEST_NOTIFICATION_ID]["title"] == "Automation Analyzer: test notification"
    assert [call.data["title"] for call in calls] == ["Automation Analyzer: test notification"]


@pytest.mark.parametrize("language", ["en", "pl"])
def test_translations_name_cause_and_action(language: str) -> None:
    import json
    from pathlib import Path
    import re

    path = Path(__file__).resolve().parents[1] / f"custom_components/{DOMAIN}/translations/{language}.json"
    data = json.loads(path.read_text())
    other = json.loads(path.with_name("pl.json" if language == "en" else "en.json").read_text())
    # Every repair (V2) names its cause and says what to do, in both languages.
    assert set(data["issues"]) == set(other["issues"]) == {ISSUE}
    for issue in data["issues"].values():
        assert issue["title"] and len(issue["description"]) > 80
        assert ("What to do:" if language == "en" else "Co zrobić:") in issue["description"]
    assert "{count}" in data["issues"][ISSUE]["description"]
    source = "".join(p.read_text() for p in path.parents[1].glob("*.py"))
    assert set(re.findall(r"translation_key=(ISSUE_[A-Z_]+)", source)) == {"ISSUE_NOTIFY_SERVICE_MISSING"}
    options = data["options"]["step"]["init"]
    for key in (notifications.CONF_NOTIFY_PROBLEMS, notifications.CONF_NOTIFY_SERVICES, notifications.CONF_SEND_TEST):
        assert options["data"][key] and options["data_description"][key], key
    if language == "pl":
        # Home Assistant's Polish menu names: Repairs is "Problemy" under System.
        text = path.read_text(encoding="utf-8")
        assert "Ustawienia → System → Problemy" in options["data_description"][notifications.CONF_NOTIFY_SERVICES]
        assert "Ustawienia → Urządzenia oraz usługi → Automation Analyzer" in data["issues"][ISSUE]["description"]
        assert "Naprawy" not in text and "Urządzenia i usługi" not in text
    else:
        # Repairs sits under System in Home Assistant's Settings.
        text = path.read_text(encoding="utf-8")
        assert "Settings → System → Repairs" in options["data_description"][notifications.CONF_NOTIFY_SERVICES]
        assert "Settings → Repairs" not in text


async def test_removal_leaves_no_notification_repair_or_memory(hass: HomeAssistant, hass_storage) -> None:
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch", "friendly_name": "Porch"})
    entry = await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_gone"]})
    assert NOTIFICATION in _shown(hass) and ir.async_get(hass).async_get_issue(DOMAIN, ISSUE)
    assert notifications.STORE_KEY in hass_storage
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert NOTIFICATION not in _shown(hass)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None
    assert notifications.STORE_KEY not in hass_storage


def test_english_counts_are_singular_or_plural_without_placeholders():
    """5.3.5: "1 automation has", "2 automations have"; never "automation(s)"."""
    from custom_components.ha_automation_analyzer.notifications import open_texts, texts

    one = {"new": ["unavailable:automation.a"], "names": {"unavailable:automation.a": "A"}, "total": 1}
    title, message, phone = texts(one, "en")
    assert title == "Automation Analyzer: 1 automation with a new problem"
    assert message.startswith("1 automation has a new problem (0 with a failed run in the last 24 hours, 1 unavailable); "
                              "1 automation has a problem now.")
    assert phone.startswith("1 automation has a new problem; 1 automation has a problem now.")
    two = {"new": ["error:automation.a", "unavailable:automation.b"],
           "names": {"error:automation.a": "A", "unavailable:automation.b": "B"}, "total": 2}
    title, message, _ = texts(two, "en")
    assert title == "Automation Analyzer: 2 automations with a new problem"
    assert message.startswith("2 automations have a new problem")
    title, message = open_texts({"unavailable:automation.a"}, "en")
    assert title == "Automation Analyzer: 1 automation with a problem"
    assert message.startswith("1 automation has a problem now")
    for text in (*texts(one, "en"), *texts(two, "en"), *open_texts({"unavailable:automation.a"}, "en")):
        assert "(s)" not in text
    pl_title, _, _ = texts(one, "pl")
    assert pl_title == "Automation Analyzer: nowy problem w automatyzacjach (1)"
