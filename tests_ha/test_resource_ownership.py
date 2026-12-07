"""Durable Lovelace ownership: receipts name only the resource the integration created.

5.3.3: the card source is settled automatically (see test_card_source.py); the
receipts still decide what removing the integration may delete.
"""

from copy import deepcopy
import asyncio
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers.storage import Store
from homeassistant.setup import async_setup_component
from homeassistant.util.file import WriteError

from custom_components.ha_automation_analyzer import frontend as card
from custom_components.ha_automation_analyzer.const import CARD_URL
from tests_ha.test_integration import _setup

KEY = "ha_automation_analyzer.frontend"
RUNTIME_KEY = "ha_automation_analyzer_frontend_ownership"


def _store(hass):
    return Store(hass, 1, KEY, private=True, atomic_writes=True)


async def _resources(hass):
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data["lovelace"].resources
    await resources.async_load()
    resources.loaded = True
    return resources


async def _register(hass):
    return await card.async_reconcile_card(hass, card.new_receipt())


async def _unregister(hass, receipt):
    await card.async_unregister(hass, receipt)
    await card.async_unregister_card(hass)


async def _owned(hass):
    data = await _store(hass).async_load()
    return (data or {}).get("owned_resources", [])


async def test_own_path_duplicates_collapse_to_one_resource_in_place(hass):
    resources = await _resources(hass)
    for url in (CARD_URL, f"{CARD_URL}?v=manual"):
        await resources.async_create_item({"res_type": "module", "url": url})
    first = list(resources.async_items())[0]["id"]
    entry = await _setup(hass)
    # 5.3.3: one resource serves the card; the first keeps its ID and gets the
    # current ?v=. It was not created by the integration, so it is not adopted.
    expected = [{"id": first, "type": "module", "url": card.versioned_card_url()}]
    assert list(resources.async_items()) == expected
    assert await _owned(hass) == []
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert list(resources.async_items()) == expected
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert list(resources.async_items()) == expected


async def test_owned_id_survives_runtime_restart_and_version_upgrade(hass):
    resources = await _resources(hass)
    assert await _register(hass) == "integration"
    original = list(resources.async_items())[0]
    assert await _owned(hass) == [original]
    hass.data.pop(RUNTIME_KEY, None)
    with patch.object(card, "VERSION", "next-version"):
        assert await _register(hass) == "integration"
        updated = list(resources.async_items())[0]
        assert updated["url"] == card.versioned_card_url()
    assert updated["id"] == original["id"]
    assert updated["url"].startswith(f"{CARD_URL}?v=next-version&h=")
    assert await _owned(hass) == [updated]
    await card.async_unregister_card(hass)
    assert list(resources.async_items()) == []
    assert await _owned(hass) == []
    await _register(hass)
    assert list(resources.async_items())[0]["id"] != original["id"]


@pytest.mark.parametrize("existing_first", [True, False])
async def test_hacs_and_own_path_duplicates_leave_one_resource(hass, existing_first):
    resources = await _resources(hass)
    if not existing_first:
        await _register(hass)
    for url in ("/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js?hacstag=1", CARD_URL, f"{CARD_URL}?manual=2"):
        await resources.async_create_item({"res_type": "module", "url": url})
    before = list(resources.async_items())
    created = await _owned(hass)
    assert await _register(hass) == "integration"
    # Without a Dashboard download on disk the integration's copy serves the card:
    # the resource it created stays (else the first on its path, else the HACS one).
    keep = created[0]["id"] if created else before[1]["id"]
    assert list(resources.async_items()) == [{"id": keep, "type": "module", "url": card.versioned_card_url()}]
    assert await _owned(hass) == (list(resources.async_items()) if created else [])
    await card.async_unregister_card(hass)
    assert list(resources.async_items()) == ([] if created else [{"id": keep, "type": "module", "url": card.versioned_card_url()}])
    assert await _owned(hass) == []


@pytest.mark.parametrize("edit", ["url", "type", "delete"])
async def test_user_edit_or_deletion_relinquishes_owned_id(hass, edit):
    resources = await _resources(hass)
    await _register(hass)
    original = list(resources.async_items())[0]
    if edit == "delete":
        await resources.async_delete_item(original["id"])
    else:
        changes = {"url": f"{CARD_URL}?user=edited"} if edit == "url" else {"res_type": "js"}
        await resources.async_update_item(original["id"], changes)
    before = deepcopy(list(resources.async_items()))
    hass.data.pop(RUNTIME_KEY, None)
    await card.async_unregister_card(hass)
    assert list(resources.async_items()) == before
    assert await _owned(hass) == []


async def test_concurrent_registration_creates_one_durable_id(hass):
    resources = await _resources(hass)
    await asyncio.gather(*(_register(hass) for _ in range(3)))
    items = list(resources.async_items())
    assert len(items) == 1
    assert await _owned(hass) == items


@pytest.mark.parametrize("swallowed", [True, False])
async def test_ownership_save_failure_rolls_back_only_created_id(hass, swallowed):
    resources = await _resources(hass)
    unrelated = await resources.async_create_item({"res_type": "module", "url": "/other.js"})
    original_write = Store._async_write_data

    async def fail_ownership(self, *args, **kwargs):
        if self.key == KEY:
            raise WriteError("disk unavailable")
        return await original_write(self, *args, **kwargs)

    if swallowed:
        failure = patch.object(Store, "_async_write_data", fail_ownership)
    else:
        original_save = Store.async_save

        async def fail_save(self, *args, **kwargs):
            if self.key == KEY:
                raise OSError("disk unavailable")
            return await original_save(self, *args, **kwargs)

        failure = patch.object(Store, "async_save", fail_save)
    with failure, pytest.raises((ValueError, OSError)):
        await _register(hass)
    assert list(resources.async_items()) == [unrelated]
    assert await _owned(hass) == []
    await _register(hass)
    assert len(await _owned(hass)) == 1


async def test_delete_failure_retains_ownership_for_retry(hass):
    resources = await _resources(hass)
    await _register(hass)
    before = deepcopy(list(resources.async_items()))
    with patch.object(resources, "async_delete_item", AsyncMock(side_effect=OSError("delete unavailable"))):
        with pytest.raises(OSError):
            await card.async_unregister_card(hass)
    assert list(resources.async_items()) == before
    assert await _owned(hass) == before
    await card.async_unregister_card(hass)
    assert list(resources.async_items()) == []
    assert await _owned(hass) == []


async def test_unavailable_collection_preserves_receipts_for_retry(hass):
    resources = await _resources(hass)
    await _register(hass)
    before = deepcopy(list(resources.async_items()))
    lovelace = hass.data.pop("lovelace")
    try:
        with pytest.raises(ValueError, match="unavailable"):
            await card.async_unregister_card(hass)
        assert await _owned(hass) == before
    finally:
        hass.data["lovelace"] = lovelace
    await card.async_unregister_card(hass)
    assert list(resources.async_items()) == []
    assert await _owned(hass) == []


async def test_manual_edit_during_ownership_read_is_not_deleted(hass):
    resources = await _resources(hass)
    await _register(hass)
    owned = deepcopy(list(resources.async_items())[0])
    original_load = Store.async_load
    edited = False

    async def edit_during_load(self, *args, **kwargs):
        nonlocal edited
        if self.key == KEY and not edited:
            edited = True
            await resources.async_update_item(owned["id"], {"url": f"{CARD_URL}?manual=during-load"})
        return await original_load(self, *args, **kwargs)

    with patch.object(Store, "async_load", edit_during_load):
        await card.async_unregister_card(hass)
    items = list(resources.async_items())
    assert len(items) == 1
    assert items[0]["id"] == owned["id"]
    assert items[0]["url"] == f"{CARD_URL}?manual=during-load"
    assert await _owned(hass) == []


@pytest.mark.parametrize("swallowed", [True, False])
@pytest.mark.parametrize("change", [{"url": "/user-edited.js"}, {"res_type": "css"}])
async def test_failed_creation_receipt_preserves_same_id_edited_during_save(hass, swallowed, change):
    resources = await _resources(hass)
    unrelated = await resources.async_create_item({"res_type": "module", "url": "/other.js"})
    edited = None

    async def edit_created():
        nonlocal edited
        created = next(item for item in resources.async_items() if item["id"] != unrelated["id"])
        edited = deepcopy(await resources.async_update_item(created["id"], change))

    original_write = Store._async_write_data
    async def fail_write(self, *args, **kwargs):
        if self.key == KEY:
            await edit_created()
            raise WriteError("disk unavailable")
        return await original_write(self, *args, **kwargs)

    original_save = Store.async_save
    async def fail_save(self, *args, **kwargs):
        if self.key == KEY:
            await edit_created()
            raise OSError("disk unavailable")
        return await original_save(self, *args, **kwargs)

    failure = patch.object(Store, "_async_write_data", fail_write) if swallowed else patch.object(Store, "async_save", fail_save)
    with failure, pytest.raises((ValueError, OSError)):
        await _register(hass)
    assert edited is not None
    assert list(resources.async_items()) == [unrelated, edited]
    assert await _owned(hass) == []


async def test_yaml_fallback_is_removed_without_touching_other_modules(hass):
    from homeassistant.components import frontend
    modules = frontend.UrlManager(lambda *_: None, ["/user-module.js"])
    hass.data[frontend.DATA_EXTRA_MODULE_URL] = modules
    receipt = card.new_receipt()
    with patch.object(card, "_lovelace_mode", return_value="yaml"):
        assert await card.async_reconcile_card(hass, receipt) == "extra_module"
    assert modules.urls == {"/user-module.js", card.versioned_card_url()}
    await _unregister(hass, receipt)
    assert modules.urls == {"/user-module.js"}


async def test_preexisting_yaml_module_is_not_adopted(hass):
    from homeassistant.components import frontend
    before = {"/user-module.js", card.versioned_card_url()}
    modules = frontend.UrlManager(lambda *_: None, list(before))
    hass.data[frontend.DATA_EXTRA_MODULE_URL] = modules
    receipt = card.new_receipt()
    with patch.object(card, "_lovelace_mode", return_value="yaml"):
        await card.async_reconcile_card(hass, receipt)
    await _unregister(hass, receipt)
    assert modules.urls == before


@pytest.mark.parametrize("preexisting", [False, True])
async def test_real_yaml_frontend_setup_reload_and_remove(hass, preexisting):
    from homeassistant.components import frontend

    assert await async_setup_component(hass, "http", {})
    # Frontend sets up its Lovelace dependency; pass YAML mode at that boundary.
    assert await async_setup_component(hass, "frontend", {"lovelace": {"mode": "yaml"}})
    assert card._lovelace_mode(hass) == "yaml"
    modules = hass.data[frontend.DATA_EXTRA_MODULE_URL]
    assert isinstance(modules, frontend.UrlManager)
    modules.add("/user-module.js")
    if preexisting:
        modules.add(card.versioned_card_url())
    before = modules.urls
    entry = await _setup(hass)
    assert modules.urls == before | {card.versioned_card_url()}
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert modules.urls == before | {card.versioned_card_url()}
    await hass.config_entries.async_remove(entry.entry_id)
    assert modules.urls == before
