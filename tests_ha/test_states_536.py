"""5.3.6: restart, disabling, hanging phones and damaged files."""

from __future__ import annotations

import asyncio
from pathlib import Path
from unittest.mock import AsyncMock

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntryDisabler, ConfigEntryState
from homeassistant.core import Context, CoreState
from homeassistant.exceptions import HomeAssistantError, Unauthorized
from homeassistant.helpers import entity_registry as er, issue_registry as ir
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_capture_events

from custom_components.ha_automation_analyzer import frontend as card, notifications
from custom_components.ha_automation_analyzer.const import DOMAIN, EVENT_UPDATED

NOTIFICATION = notifications.NOTIFICATION_ID


def _shown(hass) -> dict:
    return persistent_notification._async_get_or_create_notifications(hass)


def _phone(hass, name="mobile_app_admin") -> list:
    calls: list = []

    async def handler(call) -> None:
        calls.append(call)

    hass.services.async_register("notify", name, handler)
    return calls


def _state(hass, item, value) -> None:
    hass.states.async_set(f"automation.{item}", value, {"id": item, "friendly_name": item.title()})


async def _setup(hass, options=None, *, start=True) -> MockConfigEntry:
    for component in ("http", "lovelace", "trace"):
        assert await async_setup_component(hass, component, {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options or {}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    if start:
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    return entry


async def _restart(hass, entry) -> None:
    """What a restart does here: Home Assistant forgets its notifications and hass.data."""
    assert await hass.config_entries.async_unload(entry.entry_id)
    _shown(hass).clear()
    hass.data.pop(notifications.SHOWN, None)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


async def _analyze(hass) -> None:
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done()


async def test_after_a_restart_the_notification_is_back_and_phones_get_nothing(hass) -> None:
    phone = _phone(hass)
    _state(hass, "porch", "unavailable")
    entry = await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]})
    assert len(phone) == 1
    await _restart(hass, entry)
    assert _shown(hass)[NOTIFICATION]["title"] == "Automation Analyzer: 1 automation with a problem"
    assert "solved" not in _shown(hass)[NOTIFICATION]["message"], "nothing was solved by a restart"
    assert len(phone) == 1


async def test_a_closed_notification_stays_closed_after_a_restart_until_a_new_problem(hass, hass_storage) -> None:
    _state(hass, "porch", "unavailable")
    _state(hass, "hall", "on")
    entry = await _setup(hass)
    persistent_notification.async_dismiss(hass, NOTIFICATION)
    await hass.async_block_till_done()
    # Stored at once, before the next analysis.
    assert hass_storage[notifications.STORE_KEY]["data"]["dismissed"] == ["unavailable:automation.porch"]
    await _restart(hass, entry)
    assert NOTIFICATION not in _shown(hass)
    _state(hass, "hall", "unavailable")
    await _analyze(hass)
    assert NOTIFICATION in _shown(hass)
    # The new problem is solved: only the one closed before is left.
    _state(hass, "hall", "on")
    await _analyze(hass)
    assert NOTIFICATION not in _shown(hass)


async def test_disabling_takes_the_notification_and_repair_down_and_enabling_brings_them_back(hass) -> None:
    phone = _phone(hass)
    _state(hass, "porch", "unavailable")
    entry = await _setup(hass, {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin", "mobile_app_gone"]})
    issue = notifications.ISSUE_NOTIFY_SERVICE_MISSING
    assert NOTIFICATION in _shown(hass) and ir.async_get(hass).async_get_issue(DOMAIN, issue)
    await hass.config_entries.async_set_disabled_by(entry.entry_id, ConfigEntryDisabler.USER)
    await hass.async_block_till_done()
    assert NOTIFICATION not in _shown(hass) and ir.async_get(hass).async_get_issue(DOMAIN, issue) is None
    await hass.config_entries.async_set_disabled_by(entry.entry_id, None)
    await hass.async_block_till_done()
    assert NOTIFICATION in _shown(hass) and len(phone) == 1


async def test_a_hanging_notify_service_holds_up_neither_setup_analysis_nor_options(hass, monkeypatch, caplog) -> None:
    monkeypatch.setattr(notifications, "SEND_TIMEOUT", 0.05)

    async def hang(_call) -> None:
        await asyncio.Event().wait()

    hass.services.async_register("notify", "mobile_app_hangs", hang)
    good = _phone(hass, "mobile_app_zgood")
    _state(hass, "porch", "unavailable")
    services = ["mobile_app_hangs", "mobile_app_zgood"]
    entry = await asyncio.wait_for(_setup(hass, {notifications.CONF_NOTIFY_SERVICES: services}), 5)
    assert entry.state is ConfigEntryState.LOADED and len(good) == 1, "the other phone does not wait"
    await hass.async_block_till_done(wait_background_tasks=True)
    assert "could not send to notify.mobile_app_hangs: no answer" in caplog.text
    monkeypatch.setattr(notifications, "SEND_TIMEOUT", 30)
    flow = await hass.config_entries.options.async_init(entry.entry_id)
    await asyncio.wait_for(hass.config_entries.options.async_configure(flow["flow_id"], {
        "show_panel": True, notifications.CONF_NOTIFY_SERVICES: services, notifications.CONF_SEND_TEST: True}), 2)
    await hass.async_block_till_done()
    assert len(good) == 2


async def test_the_text_names_the_card_when_the_sidebar_panel_is_off(hass) -> None:
    _state(hass, "porch", "unavailable")
    await _setup(hass, {"show_panel": False})
    message = _shown(hass)[NOTIFICATION]["message"]
    assert "opens the Automation Analyzer card on a dashboard" in message and "sidebar" not in message
    for lang in ("en", "pl"):
        for text in (*notifications.texts({"new": [], "names": {}, "total": 0}, lang, panel=False),
                     *notifications.open_texts(set(), lang, panel=False)):
            assert "{" not in text and "sidebar" not in text and "pasku bocznym" not in text


async def test_no_counts_and_no_event_until_home_assistant_has_started(hass) -> None:
    events = async_capture_events(hass, EVENT_UPDATED)
    hass.set_state(CoreState.not_running)
    # Before their integration has loaded, registered automations are "unavailable".
    _state(hass, "porch", "unavailable")
    entry = await _setup(hass)
    flag = next(item.entity_id for item in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
                if item.domain == "binary_sensor")
    assert hass.states.get(flag).state == "unavailable", "neither a false problem nor a false all-clear"
    assert NOTIFICATION not in _shown(hass)
    _state(hass, "porch", "on")
    await hass.async_start()
    await hass.async_block_till_done()
    assert hass.states.get(flag).state == "off" and events == []


@pytest.mark.parametrize("result", [["not", "ours"], OSError("read error"), HomeAssistantError("newer version")])
async def test_an_unusable_file_is_kept_aside_and_logged(hass, tmp_path, monkeypatch, caplog, result) -> None:
    hass.config.config_dir = str(tmp_path)
    (tmp_path / ".storage").mkdir()
    path = tmp_path / ".storage" / notifications.STORE_KEY
    text = "what was there"
    path.write_text(text)
    monkeypatch.setattr(notifications.Store, "async_load", AsyncMock(side_effect=[result]))
    notifier = notifications.ProblemNotifier(hass, {})
    await notifier.async_load()
    assert notifier.announced == [] and not path.exists()
    kept = list(path.parent.glob(f"{notifications.STORE_KEY}.corrupt.*"))
    assert [item.read_text() for item in kept] == [text]
    assert str(kept[0]) in caplog.text


@pytest.mark.parametrize("data", [["x"], {"owned_resources": "x"}, {"owned_resources": ["x"]}])
async def test_damaged_resource_receipts_do_not_stop_the_integration(hass, hass_storage, data) -> None:
    hass_storage[card.OWNERSHIP_KEY] = {"version": 1, "minor_version": 1, "key": card.OWNERSHIP_KEY, "data": data}
    entry = await _setup(hass)
    assert entry.state is ConfigEntryState.LOADED


async def test_an_inactive_administrator_cannot_refresh(hass) -> None:
    await _setup(hass)
    await hass.auth.async_create_user("Owner", group_ids=["system-admin"])
    user = await hass.auth.async_create_user("Old", group_ids=["system-admin"])
    await hass.auth.async_update_user(user, is_active=False)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, context=Context(user_id=user.id))


def test_polish_texts_use_the_menu_names_of_home_assistant() -> None:
    folder = Path(notifications.__file__).parent
    text = (folder / "notifications.py").read_text() + (folder / "translations/pl.json").read_text()
    assert "w Ustawienia →" not in text and "Automatyzacje i sceny" not in text
    assert "w menu Ustawienia → Automatyzacje oraz sceny" in text
