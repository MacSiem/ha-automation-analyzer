"""5.3.6: files put back while Home Assistant runs, and a disk that refuses a save.

Runs on Home Assistant's real Store and its real list of storage files.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

from homeassistant.components import persistent_notification
from homeassistant.helpers import storage
from homeassistant.setup import async_setup_component
from homeassistant.util.file import WriteError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_automation_analyzer import frontend as card, notifications
from custom_components.ha_automation_analyzer.const import DOMAIN

KEY = notifications.STORE_KEY
PROBLEM = "unavailable:automation.porch"
PHONE = {notifications.CONF_NOTIFY_SERVICES: ["mobile_app_admin"]}


def _file(key, data, version=1) -> str:
    return json.dumps({"version": version, "minor_version": 1, "key": key, "data": data})


GOOD = _file(KEY, {"version": 1, "announced": [PROBLEM], "dismissed": [PROBLEM]})
BAD = {"not_json": "{broken", "foreign": _file(KEY, {"something": "else"}), "newer": _file(KEY, {"version": 1, "announced": []}, 9),
       "no_data": '{"version": 1}'}


async def _start(hass) -> None:
    """Home Assistant lists the storage folder, as at its start."""
    await storage.get_internal_store_manager(hass).async_initialize()


async def _setup(hass, options=None) -> MockConfigEntry:
    for component in ("http", "lovelace", "trace"):
        assert await async_setup_component(hass, component, {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options or {}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def _analyze(hass) -> None:
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    await hass.async_block_till_done(wait_background_tasks=True)


@pytest.fixture
def hass_storage():
    """The real Store instead of the plugin's one in memory."""
    return {}


@pytest.fixture
def path(tmp_path) -> Path:
    folder = tmp_path / ".storage"
    folder.mkdir()
    return folder / KEY


async def _file_at(hass, path, text, moment) -> list:
    """Put the file there at this moment; the calls to the phone after an analysis with the problem."""
    calls = []

    async def phone(call) -> None:
        calls.append(call)

    hass.services.async_register("notify", "mobile_app_admin", phone)

    def put() -> None:
        path.write_text(text)
        hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})

    if moment == "before the start":
        put()
    await _start(hass)
    entry = await _setup(hass, PHONE)
    if moment != "before the start":
        assert not path.exists()
        put()
    if moment == "running, then reload":
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
    await _analyze(hass)
    return calls


MOMENTS = ["before the start", "running", "running, then reload"]


@pytest.mark.parametrize("moment", MOMENTS)
async def test_a_file_put_back_is_used_and_kept(hass, path, moment) -> None:
    calls = await _file_at(hass, path, GOOD, moment)
    assert calls == [], "a known problem is not sent to phones again"
    assert notifications.NOTIFICATION_ID not in persistent_notification._async_get_or_create_notifications(hass)
    assert json.loads(path.read_text())["data"]["dismissed"] == [PROBLEM]
    assert list(path.parent.glob(f"{KEY}.*")) == []


@pytest.mark.parametrize("moment", MOMENTS)
@pytest.mark.parametrize("kind", BAD)
async def test_an_unusable_file_is_kept_as_a_copy(hass, path, kind, moment) -> None:
    calls = await _file_at(hass, path, BAD[kind], moment)
    assert [item.read_text() for item in path.parent.glob(f"{KEY}.corrupt.*")] == [BAD[kind]]
    assert json.loads(path.read_text())["data"]["announced"] == [PROBLEM]
    assert len(calls) == 1


async def test_resource_receipts_put_back_while_running_are_read(hass, tmp_path) -> None:
    (tmp_path / ".storage").mkdir()
    await _start(hass)
    receipts = card._ownership(hass)
    assert await receipts.load() == []
    record = {"id": "abc", "url": "/x.js", "type": "module"}
    file = tmp_path / ".storage" / card.OWNERSHIP_KEY
    file.write_text(_file(card.OWNERSHIP_KEY, {"owned_resources": [record]}))
    assert await receipts.load() == [record]
    file.write_text("{broken")
    assert await receipts.load() == []
    assert [item.read_text() for item in file.parent.glob(f"{card.OWNERSHIP_KEY}.corrupt.*")] == ["{broken"]


async def test_a_save_the_disk_refused_is_repeated_and_logged_once(hass, path, monkeypatch, caplog) -> None:
    await _start(hass)
    write = storage.Store._async_write_data

    async def refuse(self, *args):
        if self.key == KEY:
            raise WriteError("disk full")
        await write(self, *args)

    with monkeypatch.context() as patched:
        patched.setattr(storage.Store, "_async_write_data", refuse)
        hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
        await _setup(hass)
        await _analyze(hass)
    assert not path.exists()
    assert caplog.text.count("notification memory could not be stored") == 1
    await _analyze(hass)
    assert json.loads(path.read_text())["data"]["announced"] == [PROBLEM]


async def _saved_once(hass, path) -> list:
    """The integration has already written its own file ("a" is known); the calls to the phone from now on."""
    calls = []

    async def phone(call) -> None:
        calls.append(call)

    hass.services.async_register("notify", "mobile_app_admin", phone)
    hass.states.async_set("automation.a", "unavailable", {"id": "a"})
    await _start(hass)
    await _setup(hass, PHONE)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert json.loads(path.read_text())["data"]["announced"] == ["unavailable:automation.a"]
    calls.clear()
    return calls


async def test_a_good_file_put_back_after_a_save_is_taken_over(hass, path) -> None:
    calls = await _saved_once(hass, path)
    path.write_text(GOOD)
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
    await _analyze(hass)
    assert calls == [], "a problem the file knows is not sent to phones"
    data = json.loads(path.read_text())["data"]
    assert data["announced"] == ["unavailable:automation.a", PROBLEM] and data["dismissed"] == [PROBLEM]
    assert list(path.parent.glob(f"{KEY}.*")) == []


@pytest.mark.parametrize("kind", BAD)
async def test_an_unusable_file_put_there_after_a_save_is_kept_once(hass, path, kind) -> None:
    calls = await _saved_once(hass, path)
    path.write_text(BAD[kind])
    hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
    for _ in range(3):
        await _analyze(hass)
    assert [item.read_text() for item in path.parent.glob(f"{KEY}.corrupt.*")] == [BAD[kind]]
    assert json.loads(path.read_text())["data"]["announced"] == ["unavailable:automation.a", PROBLEM]
    assert len(calls) == 1


async def test_a_file_that_arrives_during_a_save_is_taken_over(hass, path, monkeypatch) -> None:
    await _saved_once(hass, path)
    save, arrived = notifications.async_save_confirmed, []

    async def during(*args):
        if not arrived:
            arrived.append(path.write_text(GOOD))
        await save(*args)

    monkeypatch.setattr(notifications, "async_save_confirmed", during)
    hass.states.async_set("automation.b", "unavailable", {"id": "b"})
    await _analyze(hass)
    data = json.loads(path.read_text())["data"]
    assert arrived and data["dismissed"] == [PROBLEM]
    assert data["announced"] == ["unavailable:automation.a", "unavailable:automation.b", PROBLEM]


async def test_without_a_change_the_file_is_not_read(hass, path, monkeypatch) -> None:
    await _saved_once(hass, path)
    reads, load = [], notifications.DiskStore.async_load

    async def counted(self):
        reads.append(self.key)
        return await load(self)

    monkeypatch.setattr(notifications.DiskStore, "async_load", counted)
    for _ in range(3):
        await _analyze(hass)
    assert KEY not in reads


async def test_a_file_that_cannot_be_set_aside_is_logged_once_and_left_alone(hass, path, monkeypatch, caplog) -> None:
    await _start(hass)
    await _setup(hass)
    path.write_text(BAD["foreign"])
    replace = os.replace

    def refuse(source, target, *args, **kwargs):
        if ".corrupt." in str(target):
            raise OSError("read-only")
        return replace(source, target, *args, **kwargs)

    with monkeypatch.context() as patched:
        patched.setattr(os, "replace", refuse)
        hass.states.async_set("automation.porch", "unavailable", {"id": "porch"})
        for _ in range(4):
            await _analyze(hass)
        assert path.read_text() == BAD["foreign"], "never overwritten without a copy"
    assert caplog.text.count("could not be set aside") == 1
    assert caplog.text.count("could not be stored") == 1
    await _analyze(hass)
    assert [item.read_text() for item in path.parent.glob(f"{KEY}.corrupt.*")] == [BAD["foreign"]]
    assert json.loads(path.read_text())["data"]["announced"] == [PROBLEM]
