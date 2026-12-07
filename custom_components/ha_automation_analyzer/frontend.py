"""Serve the bundled card and register it with Lovelace and the sidebar."""

from __future__ import annotations

import asyncio
import hashlib
import logging
import re
from copy import deepcopy
from pathlib import Path
from typing import Any

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers.storage import Store

from .const import (
    PANEL_ELEMENT,
    CARD_FILENAME,
    CARD_URL,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_URL_BASE,
    VERSION,
)

_LOGGER = logging.getLogger(__name__)

DATA_STATIC = "ha_automation_analyzer_static_registered"
DATA_OWNERSHIP = "ha_automation_analyzer_frontend_ownership"
OWNERSHIP_KEY = "ha_automation_analyzer.frontend"
DATA_EXTRA_URL = "ha_automation_analyzer_extra_js_url"


class _ResourceOwnership:
    """Serialize resource changes and retain durable creation receipts."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.lock = asyncio.Lock()

    def store(self) -> Store:
        return Store(self.hass, 1, OWNERSHIP_KEY, private=True, atomic_writes=True)

    async def load(self) -> list[dict[str, str]]:
        data = await self.store().async_load()
        return deepcopy((data or {}).get("owned_resources", []))

    async def save(self, owned: list[dict[str, str]]) -> None:
        # Store logs some disk errors without raising and defers shutdown writes.
        # Read through a fresh instance so pending memory is never a receipt.
        if self.hass.state is CoreState.stopping:
            raise ValueError("Cannot save frontend ownership while HA is stopping")
        data = {"owned_resources": deepcopy(owned)}
        await self.store().async_save(data)
        if await self.store().async_load() != data:
            raise ValueError("Frontend ownership save could not be confirmed")


def _ownership(hass: HomeAssistant) -> _ResourceOwnership:
    if DATA_OWNERSHIP not in hass.data:
        hass.data[DATA_OWNERSHIP] = _ResourceOwnership(hass)
    return hass.data[DATA_OWNERSHIP]


def _receipt(item: dict[str, Any]) -> dict[str, str]:
    return {key: item[key] for key in ("id", "url", "type")}


async def _reconcile_owned(
    state: _ResourceOwnership, resources: Any,
) -> list[dict[str, str]]:
    """Keep only creation receipts whose resource the user has not edited."""
    saved = await state.load()
    # Store I/O yields: read current resources after it, not a stale snapshot.
    current = {item["id"]: item for item in resources.async_items()}
    owned = [record for record in saved if record.get("id") in current
             and all(current[record["id"]].get(key) == record.get(key)
                     for key in ("url", "type"))]
    if owned != saved:
        await state.save(owned)
    return owned


async def _delete_owned(
    state: _ResourceOwnership, resources: Any, owned: list[dict[str, str]],
    record: dict[str, str],
) -> None:
    """Keep the receipt until deletion succeeds, then persist the reduction."""
    remaining = [item for item in owned if item["id"] != record["id"]]
    current = next((item for item in resources.async_items() if item["id"] == record["id"]), None)
    if current is not None and _receipt(current) == record:
        await resources.async_delete_item(record["id"])
    await state.save(remaining)
    owned[:] = remaining


_CARD_PATH = Path(__file__).parent / "www" / CARD_FILENAME
# Content hash of the bundled card, read once per Home Assistant run (the file
# only changes with an update, which needs a restart).
_card_revision: str | None = None


def _read_card_revision() -> str:
    return hashlib.sha256(_CARD_PATH.read_bytes()).hexdigest()[:12]


async def async_card_revision(hass: HomeAssistant) -> str | None:
    """Hash the bundled card once, in the executor."""
    global _card_revision  # noqa: PLW0603 - process-wide cache of an immutable file
    if _card_revision is None:
        try:
            _card_revision = await hass.async_add_executor_job(_read_card_revision)
        except OSError:
            return None
    return _card_revision


def versioned_card_url() -> str:
    """Return the cache-busting URL of the bundled card.

    The served files carry long cache headers, so the URL changes with the
    version and with the card bytes (``h``), never only with one of them.
    """
    if _card_revision is None:
        return f"{CARD_URL}?v={VERSION}"
    return f"{CARD_URL}?v={VERSION}&h={_card_revision}"


async def async_register_static(hass: HomeAssistant) -> None:
    """Serve custom_components/ha_automation_analyzer/www once per HA run."""
    if hass.data.get(DATA_STATIC):
        return
    www = Path(__file__).parent / "www"
    if not await hass.async_add_executor_job((www / CARD_FILENAME).is_file):
        raise FileNotFoundError(f"Bundled Automation Analyzer card missing: {CARD_FILENAME}")
    await async_card_revision(hass)
    # Cacheable: every URL that loads these files carries ?v=<version>&h=<hash>.
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL_BASE, str(www), cache_headers=True)]
    )
    hass.data[DATA_STATIC] = True


def _resources(hass: HomeAssistant) -> Any | None:
    lovelace = hass.data.get("lovelace")
    if lovelace is None:
        return None
    return getattr(lovelace, "resources", None) or (
        lovelace.get("resources") if isinstance(lovelace, dict) else None
    )


def _lovelace_mode(hass: HomeAssistant) -> str | None:
    lovelace = hass.data.get("lovelace")
    if lovelace is None:
        return None
    for attr in ("resource_mode", "mode"):
        if (mode := getattr(lovelace, attr, None)) is not None:
            return mode
    return lovelace.get("mode") if isinstance(lovelace, dict) else None


def _is_ours(url: str) -> bool:
    return url.split("?", 1)[0] == CARD_URL


# The two places HACS puts a Dashboard (plugin) download of this card. Only a
# resource at exactly one of these paths is switched in place by the repair;
# any other copy (another folder or file name) is left for the administrator.
_SWITCHABLE_LEGACY_PATH = re.compile(
    r"^/(?:hacsfiles|local/community)/ha-automation-analyzer/" + re.escape(CARD_FILENAME) + r"$"
)


def _path(url: str) -> str:
    return url.split("?", 1)[0]


def is_switchable_legacy(url: str) -> bool:
    """Whether the repair may point this resource at the integration's copy."""
    return bool(_SWITCHABLE_LEGACY_PATH.match(_path(url)))


def _is_foreign_copy(url: str) -> bool:
    path = url.split("?", 1)[0]
    filename = path.rsplit("/", 1)[-1]
    return filename == CARD_FILENAME and not _is_ours(url)


async def async_register_card(hass: HomeAssistant) -> str:
    """Register a card without adopting any resource by its URL."""
    state = _ownership(hass)
    await async_card_revision(hass)
    async with state.lock:
        url = versioned_card_url()
        resources = _resources(hass)
        if resources is None or not hasattr(resources, "async_create_item") or _lovelace_mode(hass) == "yaml":
            # Extra modules are a set: an existing URL belongs to its user.
            previous = hass.data.get(DATA_EXTRA_URL)
            if previous and previous != url:
                _remove_extra_module(hass)
            extra_modules = hass.data.get(frontend.DATA_EXTRA_MODULE_URL)
            # HA exposes a UrlManager with a public .urls frozenset.
            # It has add/remove methods but is not itself iterable.
            extra_urls = getattr(extra_modules, "urls", extra_modules or ())
            if url not in extra_urls:
                frontend.add_extra_js_url(hass, url)
                hass.data[DATA_EXTRA_URL] = url
            return "extra_js_url"
        _remove_extra_module(hass)
        if not getattr(resources, "loaded", True):
            await resources.async_load()
            resources.loaded = True
        owned = await _reconcile_owned(state, resources)
        items = list(resources.async_items())
        owned_ids = {record["id"] for record in owned}
        foreign = [item for item in items if item["id"] not in owned_ids
                   and (_is_ours(item.get("url", "")) or _is_foreign_copy(item.get("url", "")))]
        if foreign:
            for record in list(owned):
                await _delete_owned(state, resources, owned, record)
            # A resource on the integration's own path (added by hand or switched
            # by the repair) gets the current ?v= on every start, so browsers
            # fetch the card of the installed version.
            for item in foreign:
                if _is_ours(item.get("url", "")) and item.get("url") != url:
                    await resources.async_update_item(item["id"], {"url": url})
            _LOGGER.info("Automation Analyzer card already loaded from %s", foreign[0].get("url"))
            if any(_is_foreign_copy(item.get("url", "")) for item in foreign):
                return "migration_required"
            return "existing_resource"
        if owned:
            first, *rest = owned
            if first["url"] != url:
                updated = await resources.async_update_item(first["id"], {"res_type": "module", "url": url})
                next_owned = [_receipt(updated), *rest]
                await state.save(next_owned)
                owned[:] = next_owned
            for record in rest:
                await _delete_owned(state, resources, owned, record)
            return "resource"
        created = await resources.async_create_item({"res_type": "module", "url": url})
        if not isinstance(created.get("id"), str) or not created["id"]:
            raise ValueError("Lovelace did not return a created resource ID")
        record = _receipt(created)
        try:
            await state.save([record])
        except Exception:
            # Store I/O yields; a user may have edited this same ID meanwhile.
            current = next((item for item in resources.async_items() if item["id"] == record["id"]), None)
            if current is not None and _receipt(current) == record:
                await resources.async_delete_item(record["id"])
            raise
        return "resource"


def legacy_resource_urls(hass: HomeAssistant) -> list[str]:
    """URLs of Automation Analyzer copies outside the integration (for the repair text)."""
    resources = _resources(hass)
    if resources is None or not hasattr(resources, "async_items"):
        return []
    return [item.get("url", "") for item in resources.async_items()
            if _is_foreign_copy(item.get("url", ""))]


async def async_switch_legacy_resource(hass: HomeAssistant) -> str:
    """Point the HACS Dashboard resource at the integration's copy, in place.

    Called from the repair after the administrator confirms. The resource keeps
    its ID and only its URL changes, so dashboards never lose the card. Only a
    resource at exactly /hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js
    or /local/community/ha-automation-analyzer/ha-automation-analyzer.js is
    changed; when the integration's copy is already loaded, such a duplicate is
    removed instead. YAML resources and copies at other paths are left to the
    administrator.
    """
    state = _ownership(hass)
    await async_card_revision(hass)
    async with state.lock:
        resources = _resources(hass)
        if (resources is None or not hasattr(resources, "async_update_item")
                or _lovelace_mode(hass) == "yaml"):
            return "manual_required"
        if not getattr(resources, "loaded", True):
            await resources.async_load()
            resources.loaded = True
        url = versioned_card_url()
        items = list(resources.async_items())
        legacy = [item for item in items if is_switchable_legacy(item.get("url", ""))]
        has_own = any(_is_ours(item.get("url", "")) for item in items)
        for item in legacy:
            if not has_own:
                await resources.async_update_item(item["id"], {"url": url})
                has_own = True
            else:
                await resources.async_delete_item(item["id"])
    result = await async_register_card(hass)
    if result != "migration_required" and legacy:
        return "switched"
    return result


async def async_remove_card_resources(hass: HomeAssistant) -> None:
    """When the integration is removed, drop every resource on its own path.

    Its static path is gone after the next restart, so such a resource would
    only leave dashboards with an error. Other resources are not touched.
    """
    resources = _resources(hass)
    if (resources is None or not hasattr(resources, "async_delete_item")
            or _lovelace_mode(hass) == "yaml"):
        return
    if not getattr(resources, "loaded", True):
        await resources.async_load()
        resources.loaded = True
    for item in list(resources.async_items()):
        if _is_ours(item.get("url", "")):
            await resources.async_delete_item(item["id"])


def _remove_extra_module(hass: HomeAssistant) -> None:
    """Remove the YAML module only when this HA run actually added it."""
    if url := hass.data.pop(DATA_EXTRA_URL, None):
        try:
            frontend.remove_extra_js_url(hass, url)
        except KeyError:
            pass


async def async_unregister_card(hass: HomeAssistant) -> None:
    """Delete only resources with still-valid durable creation receipts."""
    state = _ownership(hass)
    async with state.lock:
        _remove_extra_module(hass)
        resources = _resources(hass)
        if resources is None or not hasattr(resources, "async_delete_item"):
            # A missing collection does not prove the resources were removed.
            if await state.load():
                raise ValueError("Lovelace resources unavailable for ownership cleanup")
            return
        if not getattr(resources, "loaded", True):
            await resources.async_load()
            resources.loaded = True
        owned = await _reconcile_owned(state, resources)
        for record in list(owned):
            await _delete_owned(state, resources, owned, record)


async def async_register_panel(hass: HomeAssistant) -> bool:
    """Add the admin-only sidebar panel unless the URL path is already taken."""
    panels = hass.data.get(frontend.DATA_PANELS, {})
    if PANEL_URL_PATH in panels:
        _LOGGER.info("Sidebar path /%s is already in use; not adding the Automation Analyzer panel", PANEL_URL_PATH)
        return False
    await async_card_revision(hass)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        module_url=versioned_card_url(),
        embed_iframe=False,
        require_admin=True,
        config={},
    )
    return True


def async_unregister_panel(hass: HomeAssistant) -> None:
    """Remove the sidebar panel this integration added (callers track ownership)."""
    if PANEL_URL_PATH in hass.data.get(frontend.DATA_PANELS, {}):
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
