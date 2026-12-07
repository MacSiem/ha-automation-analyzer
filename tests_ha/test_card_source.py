"""5.3.3: one source of the card, settled without repairs, in a real Home Assistant core.

The newer of the integration's copy and the Dashboard (HACS plugin) download
serves the card, the integration's on a tie. Scenario IDs follow the W3 HACS
simulation matrix (T3-T10).
"""

from __future__ import annotations

from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.components import frontend
from homeassistant.config_entries import ConfigEntryDisabler, ConfigEntryState
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.ha_automation_analyzer import frontend as card
from custom_components.ha_automation_analyzer.const import CARD_URL, DOMAIN, PANEL_URL_PATH, VERSION

HACS_RESOURCE = "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1181460307532"
COMMUNITY = "/local/community/ha-automation-analyzer/ha-automation-analyzer.js"


@pytest.fixture(autouse=True)
def config_dir(hass, tmp_path: Path):
    hass.config.config_dir = str(tmp_path)
    yield tmp_path


@pytest.fixture
def fast_reconcile():
    with patch.object(card, "RECONCILE_DELAY", 0):
        yield


async def _create_entry(hass) -> MockConfigEntry:
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED
    return entry


def _own():
    return card.versioned_card_url()


def _items(hass):
    return [(item["id"], item["url"]) for item in hass.data["lovelace"].resources.async_items()]


def _urls(hass):
    return [item["url"] for item in hass.data["lovelace"].resources.async_items()]


def _extra_modules(hass):
    modules = hass.data.get(frontend.DATA_EXTRA_MODULE_URL)
    return sorted(url for url in (getattr(modules, "urls", modules) or ()) if url.split("?", 1)[0].endswith("ha-automation-analyzer.js"))


def _issues(hass):
    return [issue_id for (domain, issue_id) in ir.async_get(hass).issues if domain == DOMAIN]


def _panel_module(hass):
    return hass.data[frontend.DATA_PANELS][PANEL_URL_PATH].config["_panel_custom"]["module_url"]


def _plugin(hass, version):
    """Write or remove the Dashboard (HACS plugin) download, as HACS does."""
    path = Path(hass.config.path("www", "community", "ha-automation-analyzer", "ha-automation-analyzer.js"))
    if version is None:
        path.unlink(missing_ok=True)
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"/* HA Tools split — ha-automation-analyzer v{version} — single-tool standalone repo */\n")


def _shift(delta):
    major, minor, patch_ = (int(part) for part in VERSION.split("."))
    return f"{major}.{minor}.{patch_ + delta}"


def _storage(hass_storage, *items):
    hass_storage["lovelace_resources"] = {"version": 1, "minor_version": 1, "key": "lovelace_resources",
                                          "data": {"items": [{"id": item_id, "type": "module", "url": url}
                                                             for item_id, url in items]}}


def _yaml(resources):
    """Lovelace YAML resources; the key is resource_mode since 2026.x, mode before."""
    from homeassistant.components.lovelace import const as lovelace_const
    key = "resource_mode" if hasattr(lovelace_const, "CONF_RESOURCE_MODE") else "mode"
    return {"lovelace": {key: "yaml", "resources": resources}}


async def _settle(hass):
    # The reconcile runs as a background task after the change notification.
    for _ in range(3):
        await hass.async_block_till_done(wait_background_tasks=True)


async def test_fresh_integration_gets_one_resource_and_the_panel_imports_it(hass, hass_storage):
    """T2: storage mode, integration only: one resource, no extra module, no repair."""
    assert await async_setup_component(hass, "lovelace", {})
    entry = await _create_entry(hass)
    assert _urls(hass) == [_own()]
    assert _extra_modules(hass) == [] and _issues(hass) == []
    assert _panel_module(hass) == _own()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert PANEL_URL_PATH not in hass.data[frontend.DATA_PANELS]
    # Unloading also happens on every restart: the resource stays, nothing is duplicated.
    assert _urls(hass) == [_own()]
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert _urls(hass) == [_own()]


async def test_dashboard_resource_of_the_same_version_is_switched_in_place_without_repair(hass, hass_storage):
    """T3: plugin and integration of one version: one resource, the integration's, same ID."""
    _plugin(hass, VERSION)
    _storage(hass_storage, ("hacs", HACS_RESOURCE), ("other", "/hacsfiles/other/other.js"))
    assert await async_setup_component(hass, "lovelace", {})
    assert await async_setup_component(hass, "repairs", {})
    entry = await _create_entry(hass)
    assert _items(hass) == [("hacs", _own()), ("other", "/hacsfiles/other/other.js")]
    assert _extra_modules(hass) == [] and _issues(hass) == []
    assert _panel_module(hass) == _own()
    # T6: removing the integration hands the same resource back to the Dashboard download.
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert _items(hass) == [("hacs", f"{COMMUNITY}?v={VERSION}"), ("other", "/hacsfiles/other/other.js")]
    assert _issues(hass) == []


async def test_newer_dashboard_download_keeps_its_resource_and_serves_the_panel(hass, hass_storage):
    """T3a: the newer copy wins; the HACS resource stays as HACS set it."""
    _plugin(hass, _shift(1))
    _storage(hass_storage, ("own", CARD_URL), ("hacs", HACS_RESOURCE))
    assert await async_setup_component(hass, "lovelace", {})
    entry = await _create_entry(hass)
    assert _items(hass) == [("hacs", HACS_RESOURCE)]
    assert _extra_modules(hass) == [] and _issues(hass) == []
    # The panel imports the bundle the dashboards load, so both run one version.
    assert _panel_module(hass) == HACS_RESOURCE
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert _items(hass) == [("hacs", HACS_RESOURCE)]


async def test_newer_integration_switches_the_dashboard_resource_in_place(hass, hass_storage):
    """T3b: the integration is newer: the HACS resource keeps its ID and gets the integration URL."""
    _plugin(hass, _shift(-1))
    _storage(hass_storage, ("hacs", f"{COMMUNITY}?v=1181460307-v{_shift(-1)}"))
    assert await async_setup_component(hass, "lovelace", {})
    await _create_entry(hass)
    assert _items(hass) == [("hacs", _own())]
    assert _panel_module(hass) == _own()


async def test_resource_changes_are_followed_without_restart(hass, hass_storage, fast_reconcile):
    """T4/T5/T5a: the resource collection listener keeps one source; the panel follows."""
    _plugin(hass, VERSION)
    _storage(hass_storage, ("hacs", HACS_RESOURCE))
    assert await async_setup_component(hass, "lovelace", {})
    entry = await _create_entry(hass)
    resources = hass.data["lovelace"].resources
    assert _items(hass) == [("hacs", _own())]
    # T5a: download of the same version again: HACS adds its resource again.
    await resources.async_create_item({"res_type": "module", "url": HACS_RESOURCE})
    await _settle(hass)
    assert _items(hass) == [("hacs", _own())]
    # T5: update to a newer version: new file, then HACS adds its resource.
    _plugin(hass, _shift(2))
    await resources.async_create_item({"res_type": "module", "url": HACS_RESOURCE + "2"})
    await _settle(hass)
    assert _urls(hass) == [HACS_RESOURCE + "2"]
    assert _panel_module(hass) == HACS_RESOURCE + "2"
    # T4: Remove in HACS: files first, then its resource. The integration's comes back at once.
    _plugin(hass, None)
    await resources.async_delete_item(resources.async_items()[0]["id"])
    await _settle(hass)
    assert _urls(hass) == [_own()]
    assert _panel_module(hass) == _own()
    assert _issues(hass) == [] and _extra_modules(hass) == []
    # After unload nothing follows any more.
    assert await hass.config_entries.async_unload(entry.entry_id)
    await resources.async_create_item({"res_type": "module", "url": HACS_RESOURCE})
    await _settle(hass)
    assert _urls(hass) == [_own(), HACS_RESOURCE]


async def test_retired_repair_of_5_3_is_removed_on_update(hass, hass_storage):
    """T10: the resource was switched by the 5.3.2 repair and its issue is still registered."""
    _plugin(hass, VERSION)
    _storage(hass_storage, ("hacs", f"{CARD_URL}?v=5.3.2&h=0123456789ab"))
    ir.async_create_issue(hass, DOMAIN, "legacy_card_resource", is_fixable=True,
                          severity=ir.IssueSeverity.WARNING, translation_key="legacy_card_resource")
    assert _issues(hass) == ["legacy_card_resource"]
    assert await async_setup_component(hass, DOMAIN, {})
    assert _issues(hass) == []
    assert await async_setup_component(hass, "lovelace", {})
    await _create_entry(hass)
    assert _issues(hass) == []
    assert _items(hass) == [("hacs", _own())]


async def test_disabling_the_integration_hands_the_card_back(hass, hass_storage):
    _plugin(hass, VERSION)
    _storage(hass_storage, ("hacs", HACS_RESOURCE))
    assert await async_setup_component(hass, "lovelace", {})
    entry = await _create_entry(hass)
    assert _items(hass) == [("hacs", _own())]
    assert await hass.config_entries.async_set_disabled_by(entry.entry_id, ConfigEntryDisabler.USER)
    await hass.async_block_till_done()
    assert _items(hass) == [("hacs", f"{COMMUNITY}?v={VERSION}")]
    assert PANEL_URL_PATH not in hass.data[frontend.DATA_PANELS]
    assert await hass.config_entries.async_set_disabled_by(entry.entry_id, None)
    await hass.async_block_till_done()
    assert _items(hass) == [("hacs", _own())]


async def test_removing_the_integration_without_the_download_removes_its_resource(hass, hass_storage):
    _storage(hass_storage, ("other", "/hacsfiles/other/other.js"), ("manual", "/local/ha-automation-analyzer.js"))
    assert await async_setup_component(hass, "lovelace", {})
    entry = await _create_entry(hass)
    assert _urls(hass) == ["/hacsfiles/other/other.js", "/local/ha-automation-analyzer.js"], \
        "A copy at another path is the administrator's; nothing is added next to it"
    assert _extra_modules(hass) == [] and _issues(hass) == []
    await hass.data["lovelace"].resources.async_delete_item("manual")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert _urls(hass) == ["/hacsfiles/other/other.js", _own()]
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert _urls(hass) == ["/hacsfiles/other/other.js"]


async def test_yaml_resources_without_the_card_get_the_module_and_no_repair(hass):
    """T7a: YAML is never edited; the integration adds its module and raises nothing."""
    assert await async_setup_component(hass, "lovelace", _yaml([]))
    entry = await _create_entry(hass)
    assert _extra_modules(hass) == [_own()]
    assert _panel_module(hass) == _own()
    assert _issues(hass) == []
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert _extra_modules(hass) == [] and _issues(hass) == []


async def test_yaml_resource_with_the_integration_card_adds_nothing(hass):
    assert await async_setup_component(hass, "lovelace", _yaml([{"url": CARD_URL, "type": "module"}]))
    await _create_entry(hass)
    assert _extra_modules(hass) == [] and _issues(hass) == []


async def test_yaml_dashboard_download_is_followed_on_disk(hass, fast_reconcile):
    """T7: YAML lists the Dashboard download; removing it brings the module without a restart."""
    _plugin(hass, VERSION)
    assert await async_setup_component(hass, "lovelace", _yaml([{"url": HACS_RESOURCE, "type": "module"}]))
    await _create_entry(hass)
    assert _extra_modules(hass) == [] and _issues(hass) == []
    assert _panel_module(hass) == HACS_RESOURCE
    _plugin(hass, None)
    async_fire_time_changed(hass, dt_util.utcnow() + card.YAML_RECHECK_INTERVAL)
    await _settle(hass)
    assert _extra_modules(hass) == [_own()]
    assert _panel_module(hass) == _own()
    _plugin(hass, VERSION)
    async_fire_time_changed(hass, dt_util.utcnow() + 2 * card.YAML_RECHECK_INTERVAL)
    await _settle(hass)
    assert _extra_modules(hass) == []
    assert [item["url"] for item in hass.data["lovelace"].resources.async_items()] == [HACS_RESOURCE]


async def test_panel_off_registers_no_panel(hass):
    assert await async_setup_component(hass, "lovelace", {})
    assert await async_setup_component(hass, "http", {})
    entry = MockConfigEntry(domain=DOMAIN, data={}, options={"show_panel": False}, unique_id=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert PANEL_URL_PATH not in hass.data[frontend.DATA_PANELS]
    assert _urls(hass) == [_own()]
