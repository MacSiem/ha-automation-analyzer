"""5.3.2: the repair switches the HACS Dashboard resource in place (no gap)."""

from __future__ import annotations

import pytest
from homeassistant.components.repairs import DOMAIN as REPAIRS_DOMAIN
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component

from custom_components.ha_automation_analyzer import frontend as card
from custom_components.ha_automation_analyzer.const import CARD_URL, DOMAIN
from tests_ha.test_integration import _setup

ISSUE = "legacy_card_resource"
HACS_URL = "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1181460297"
COMMUNITY_URL = "/local/community/ha-automation-analyzer/ha-automation-analyzer.js"
UNRELATED_URL = "/local/community/Bubble-Card/bubble-card.js"


async def _resources(hass):
    assert await async_setup_component(hass, "lovelace", {})
    assert await async_setup_component(hass, "repairs", {})
    resources = hass.data["lovelace"].resources
    await resources.async_load()
    resources.loaded = True
    return resources


async def _add(resources, url):
    return await resources.async_create_item({"res_type": "module", "url": url})


async def _fix(hass):
    manager = hass.data[REPAIRS_DOMAIN]["flow_manager"]
    flow = await manager.async_init(DOMAIN, data={"issue_id": ISSUE})
    return manager, flow


@pytest.mark.parametrize("legacy_url", [HACS_URL, COMMUNITY_URL])
async def test_repair_switches_the_dashboard_resource_in_place(hass, legacy_url):
    resources = await _resources(hass)
    legacy = await _add(resources, legacy_url)
    other = await _add(resources, UNRELATED_URL)
    entry = await _setup(hass)
    # Setup leaves the old resource alone (no second copy) and opens the repair.
    assert list(resources.async_items()) == [legacy, other]
    issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE)
    assert issue is not None and issue.is_fixable and issue.translation_key == ISSUE

    manager, flow = await _fix(hass)
    assert flow["type"] is FlowResultType.FORM and flow["step_id"] == "confirm"
    assert flow["description_placeholders"] == {"resources": legacy_url}
    assert list(resources.async_items()) == [legacy, other], "nothing changes before Submit"

    flow = await manager.async_configure(flow["flow_id"], {})
    assert flow["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    items = list(resources.async_items())
    assert [item["id"] for item in items] == [legacy["id"], other["id"]], "same ID, nothing added or removed"
    assert items[0]["url"] == card.versioned_card_url() and items[0]["type"] == "module"
    assert items[1] == other
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None

    # Next start: the switched resource is the integration's copy; no issue, no duplicate.
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert [item["id"] for item in resources.async_items()] == [legacy["id"], other["id"]]
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None


async def test_duplicate_next_to_the_integration_copy_is_removed(hass):
    resources = await _resources(hass)
    own = await _add(resources, f"{CARD_URL}?v=5.3.1")
    await _add(resources, HACS_URL)
    await _setup(hass)
    own_now = next(item for item in resources.async_items() if item["id"] == own["id"])
    assert own_now["url"] == card.versioned_card_url(), "?v= updated at start-up"
    manager, flow = await _fix(hass)
    flow = await manager.async_configure(flow["flow_id"], {})
    assert flow["type"] is FlowResultType.CREATE_ENTRY
    assert list(resources.async_items()) == [own_now]


@pytest.mark.parametrize("url", [
    "/local/my-cards/ha-automation-analyzer.js",
    "/local/community/ha-automation-analyzer-fork/ha-automation-analyzer.js",
])
async def test_a_copy_at_another_path_is_left_to_the_administrator(hass, url):
    resources = await _resources(hass)
    manual = await _add(resources, url)
    await _setup(hass)
    manager, flow = await _fix(hass)
    assert flow["description_placeholders"] == {"resources": url}
    flow = await manager.async_configure(flow["flow_id"], {})
    assert flow["type"] is FlowResultType.FORM
    assert flow["errors"] == {"base": "legacy_resource_remains"}
    assert list(resources.async_items()) == [manual]
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is not None


async def test_yaml_resources_are_changed_by_hand(hass, monkeypatch):
    resources = await _resources(hass)
    legacy = await _add(resources, HACS_URL)
    await _setup(hass)
    monkeypatch.setattr(card, "_lovelace_mode", lambda _hass: "yaml")
    manager, flow = await _fix(hass)
    flow = await manager.async_configure(flow["flow_id"], {})
    assert flow["errors"] == {"base": "resources_unavailable"}
    assert list(resources.async_items()) == [legacy]


async def test_removing_the_integration_removes_resources_on_its_path_only(hass):
    resources = await _resources(hass)
    await _add(resources, HACS_URL)
    other = await _add(resources, UNRELATED_URL)
    manual = await _add(resources, "/local/my-cards/ha-automation-analyzer.js")
    entry = await _setup(hass)
    manager, flow = await _fix(hass)
    flow = await manager.async_configure(flow["flow_id"], {})
    # The manual /local copy still needs the administrator; the HACS one is switched.
    assert flow["errors"] == {"base": "legacy_resource_remains"}
    assert sorted(item["url"] for item in resources.async_items()) == sorted(
        [card.versioned_card_url(), UNRELATED_URL, manual["url"]])
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert list(resources.async_items()) == [other, manual]
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE) is None


def test_switchable_paths_are_exact():
    ok = ["/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js",
          "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1",
          "/local/community/ha-automation-analyzer/ha-automation-analyzer.js?v=5.3.0"]
    no = ["/local/ha-automation-analyzer.js", "/local/community/ha-automation-analyzer/sub/ha-automation-analyzer.js",
          "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js.gz", CARD_URL,
          "/hacsfiles/ha-automation-analyzer/other.js",
          "https://example.invalid/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js"]
    assert [card.is_switchable_legacy(url) for url in ok] == [True] * len(ok)
    assert [card.is_switchable_legacy(url) for url in no] == [False] * len(no)
