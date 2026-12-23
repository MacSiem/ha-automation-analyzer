"""5.3.6: the command and the action exist without a loaded entry, a failed setup
leaves nothing behind, and what every user can read holds no names or details."""

from __future__ import annotations

from contextlib import contextmanager
from copy import deepcopy
from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.components import frontend, persistent_notification
from homeassistant.components.trace import async_store_trace
from homeassistant.components.trace.models import RestoredTrace
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import Context
from homeassistant.exceptions import ServiceValidationError, Unauthorized, UnknownUser
from homeassistant.helpers import entity_platform, issue_registry as ir
from homeassistant.helpers.translation import async_get_translations
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

import custom_components.ha_automation_analyzer as integration
from custom_components.ha_automation_analyzer import frontend as card, notifications, summary
from custom_components.ha_automation_analyzer.const import CARD_URL, DOMAIN, PANEL_URL_PATH, RESTRICTED_OPTIONS

HACS_RESOURCE = "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1"
CANARY = "bedroomsafe"


async def _prepare(hass, options=None):
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data["lovelace"].resources
    await resources.async_load()
    resources.loaded = True
    entry = MockConfigEntry(domain=DOMAIN, data={}, options=options or {}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    return resources, entry


async def _start(hass, entry) -> bool:
    result = await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return result


async def _summary(client, number=1):
    await client.send_json({"id": number, "type": f"{DOMAIN}/summary"})
    return await client.receive_json()


@pytest.mark.parametrize("state", ["unloaded", "never_added"])
async def test_action_and_command_say_not_loaded_after_the_permission_check(
    hass, hass_ws_client, hass_read_only_access_token, hass_read_only_user, state
):
    if state == "unloaded":
        _resources, entry = await _prepare(hass)
        assert await _start(hass, entry)
        assert await hass.config_entries.async_unload(entry.entry_id)
    else:
        assert await async_setup_component(hass, "http", {})
        assert await async_setup_component(hass, DOMAIN, {})
    error = (await _summary(await hass_ws_client(hass)))["error"]
    assert error["code"] == "not_loaded"
    assert (error["translation_domain"], error["translation_key"]) == (DOMAIN, "not_loaded")
    # Permissions first: a household member learns nothing about the integration's state.
    member = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await _summary(member))["error"]["code"] == "unauthorized"
    with pytest.raises(ServiceValidationError) as caught:
        await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    assert (caught.value.translation_domain, caught.value.translation_key) == (DOMAIN, "not_loaded")
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, context=Context(user_id=hass_read_only_user.id))
    with pytest.raises(UnknownUser):
        await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True, context=Context(user_id="gone"))


async def test_command_works_again_after_a_reload(hass, hass_ws_client):
    _resources, entry = await _prepare(hass)
    assert await _start(hass, entry)
    client = await hass_ws_client(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert (await _summary(client, 1))["error"]["code"] == "not_loaded"
    assert await _start(hass, entry)
    assert (await _summary(client, 2))["result"]["schema"] == "aa-trace-summary-v1"


async def test_not_loaded_message_and_action_description_are_translated(hass):
    assert await async_setup_component(hass, DOMAIN, {})
    for language, message, callers in (
        ("en", "Automation Analyzer is not loaded.", "automations and scripts can always run it"),
        ("pl", "Automation Analyzer nie jest załadowany.", "automatyzacje i skrypty mogą uruchomić ją zawsze"),
    ):
        strings = await async_get_translations(hass, language, "exceptions", [DOMAIN])
        assert strings[f"component.{DOMAIN}.exceptions.not_loaded.message"].startswith(message)
        strings = await async_get_translations(hass, language, "services", [DOMAIN])
        assert callers in strings[f"component.{DOMAIN}.services.refresh.description"]


@contextmanager
def _failing(hass, stage):
    """Make one setup step fail after everything before it has really happened."""
    error = RuntimeError(f"synthetic {stage} failure")
    if stage == "panel":
        with patch.object(card.panel_custom, "async_register_panel", side_effect=error):
            yield
    elif stage == "platforms":
        real_forward = hass.config_entries.async_forward_entry_setups

        async def forward(entry, platforms):
            await real_forward(entry, platforms)
            raise error

        with patch.object(hass.config_entries, "async_forward_entry_setups", forward):
            yield
    else:
        with patch.object(integration, "async_at_started", side_effect=error):
            yield


@pytest.mark.parametrize("stage", ["panel", "platforms", "listeners"])
async def test_failed_setup_removes_what_it_created_and_reload_works(hass, stage, hass_storage):
    resources, entry = await _prepare(hass)
    other = deepcopy(await resources.async_create_item({"res_type": "module", "url": "/local/mine.js"}))
    with _failing(hass, stage):
        assert not await _start(hass, entry)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    assert list(resources.async_items()) == [other]
    assert hass_storage.get(card.OWNERSHIP_KEY, {}).get("data", {}).get("owned_resources", []) == []
    assert PANEL_URL_PATH not in hass.data.get(frontend.DATA_PANELS, {})
    assert not [platform for platform in entity_platform.async_get_platforms(hass, DOMAIN) if platform.entities]
    assert not entry.update_listeners

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED
    assert [item["url"] for item in resources.async_items()] == ["/local/mine.js", card.versioned_card_url()]
    assert PANEL_URL_PATH in hass.data[frontend.DATA_PANELS]
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)


@pytest.mark.parametrize("url", [HACS_RESOURCE, f"{CARD_URL}?v=5.3.0"])
async def test_failed_setup_keeps_a_card_resource_that_existed_before(hass, url):
    resources, entry = await _prepare(hass)
    before = await resources.async_create_item({"res_type": "module", "url": url})
    with _failing(hass, "platforms"):
        assert not await _start(hass, entry)
    assert [item["id"] for item in resources.async_items()] == [before["id"]]


async def test_failed_setup_keeps_a_resource_edited_meanwhile(hass):
    resources, _entry = await _prepare(hass)
    receipt = await card.async_register(hass, False)
    item = next(iter(resources.async_items()))
    await resources.async_update_item(item["id"], {"url": "/local/edited.js"})
    await card.async_discard(hass, receipt)
    assert [entry["url"] for entry in resources.async_items()] == ["/local/edited.js"]


async def test_failed_setup_leaves_a_foreign_panel_alone(hass):
    _resources, entry = await _prepare(hass)
    assert await async_setup_component(hass, "frontend", {})
    frontend.async_register_built_in_panel(
        hass, "iframe", sidebar_title="Other", sidebar_icon="mdi:web",
        frontend_url_path=PANEL_URL_PATH, config={"url": "/x"},
    )
    with _failing(hass, "platforms"):
        assert not await _start(hass, entry)
    assert hass.data[frontend.DATA_PANELS][PANEL_URL_PATH].component_name == "iframe"


@pytest.mark.parametrize("language", ["en", "pl"])
async def test_what_every_user_can_read_holds_no_names(hass, language, caplog):
    hass.config.language = language
    hass.states.async_set(f"automation.{CANARY}", "unavailable", {"id": CANARY, "friendly_name": CANARY})
    options = {key: True for key in RESTRICTED_OPTIONS.values()}
    _resources, entry = await _prepare(hass, {**options, notifications.CONF_NOTIFY_SERVICES: [f"mobile_app_{CANARY}"]})
    assert await _start(hass, entry)
    shown = persistent_notification._async_get_or_create_notifications(hass)[notifications.NOTIFICATION_ID]
    issues = [(issue.issue_id, dict(issue.translation_placeholders or {}))
              for (domain, _), issue in ir.async_get(hass).issues.items() if domain == DOMAIN]
    assert issues == [(notifications.ISSUE_NOTIFY_SERVICE_MISSING, {"count": "1"})]
    states = [(state.entity_id, state.state, dict(state.attributes)) for state in hass.states.async_all()
              if state.domain != "automation"]
    assert len(states) >= 8
    assert CANARY not in repr([shown["title"], shown["message"], issues, states])
    # The administrator finds the name of the missing service in the log, once per change.
    assert caplog.text.count(f"no longer exist: notify.mobile_app_{CANARY}") == 1
    await hass.services.async_call(DOMAIN, "refresh", {}, blocking=True)
    assert caplog.text.count(f"no longer exist: notify.mobile_app_{CANARY}") == 1


async def test_summary_uses_the_loaded_time_zone(hass, hass_ws_client, monkeypatch):
    """A zone name is read from disk, which must not happen in the event loop."""
    _resources, entry = await _prepare(hass, {RESTRICTED_OPTIONS["health_score"]: True})
    hass.states.async_set("automation.porch", "on", {"id": "porch"})
    assert await async_setup_component(hass, "trace", {})
    start = dt_util.utcnow()  # one run: without any there is nothing to rate
    async_store_trace(hass, RestoredTrace({
        "short_dict": {"domain": "automation", "item_id": "porch", "run_id": "one", "state": "stopped", "script_execution": "finished",
                       "timestamp": {"start": start.isoformat(), "finish": start.isoformat()}},
        "extended_dict": {"domain": "automation", "item_id": "porch", "run_id": "one", "context": Context().as_dict()}}), 5)

    def from_disk(_name):
        raise AssertionError("time zone read from disk")

    monkeypatch.setattr(summary, "ZoneInfo", from_disk)
    assert await _start(hass, entry)
    assert (await _summary(await hass_ws_client(hass)))["result"]["schema"] == "aa-trace-summary-v1"
    assert entry.runtime_data.coordinator.restricted["health_score"] is not None


async def test_on_screen_reads_what_core_shows(hass):
    """Contract with Home Assistant: without its internal list a closed notification is not noticed."""
    assert not notifications._on_screen(hass)
    persistent_notification.async_create(hass, "message", title="title", notification_id=notifications.NOTIFICATION_ID)
    assert notifications._on_screen(hass)
    persistent_notification.async_dismiss(hass, notifications.NOTIFICATION_ID)
    assert not notifications._on_screen(hass)


def test_served_file_never_leaves_the_www_folder(hass):
    www = Path(hass.config.path("www"))
    assert card._served_file(hass, "/local/a/../b%20c.js") == str(www / "b c.js")
    assert card._served_file(hass, "/hacsfiles/x/y.js") == str(www / "community/x/y.js")
    for outside in ("/local/../secrets.yaml", "/local/%2e%2e/secrets.yaml", "/hacsfiles/../../secrets.yaml"):
        assert card._served_file(hass, outside) is None
