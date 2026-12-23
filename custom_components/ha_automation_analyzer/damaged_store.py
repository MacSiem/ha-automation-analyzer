"""Small Store files: never overwritten unread, and saved only when they are on the disk."""

from __future__ import annotations

from collections.abc import Callable
import json
import logging
import os
from pathlib import Path
from typing import Any

from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)
# hass.data: files that could not be set aside, so that each is logged once.
NOT_SET_ASIDE = f"{DOMAIN}_not_set_aside"


def _read_file(path: str, version: int) -> Any:
    """The stored data straight from the disk; None when there is no file (or an empty object)."""
    try:
        raw = Path(path).read_bytes()
    except FileNotFoundError:
        return None
    content = json.loads(raw)
    if content == {}:
        return None
    if not isinstance(content, dict) or content.get("version") != version or content.get("data") is None:
        raise ValueError("not a file of this version")
    return content["data"]


class DiskStore(Store):
    """A Store that says "no file" only when there is none.

    Home Assistant lists the storage folder once, at its start, and answers
    ``None`` from that list. A file put back from a backup while it runs would
    look missing, and the next save would replace it.
    """

    async def async_load(self) -> Any:
        data = await super().async_load()
        if data is None:
            data = await self.hass.async_add_executor_job(_read_file, self.path, self.version)
        return data


class FileChangedError(Exception):
    """The file is not the one this integration last read or wrote; it was not overwritten."""


async def async_save_confirmed(store: Store, data: Any, known: Any) -> None:
    """Replace the content ``known`` with ``data`` and read it back.

    Somebody can put another file there at any time, so the disk is read right
    before the write. Store only logs a write error (e.g. a full disk) and
    raises nothing, so it is read afterwards too.
    """
    try:
        current = await store.async_load()
    except Exception as err:  # noqa: BLE001 - unreadable, so not what was saved last
        raise FileChangedError(store.key) from err
    if current != known:
        raise FileChangedError(store.key)
    await store.async_save(data)
    if await store.async_load() != data:
        raise OSError(f"{store.key} was not written")


def _remove_copies(path: str) -> None:
    source = Path(path)
    for item in list(source.parent.iterdir()) if source.parent.is_dir() else ():
        if item.name.startswith(f"{source.name}.corrupt."):
            item.unlink(missing_ok=True)


async def async_remove_with_copies(hass, store: Store) -> None:
    """Remove the file and the copies of unusable ones that were set aside."""
    await store.async_remove()
    await async_remove_copies(hass, store)


async def async_remove_copies(hass, store: Store) -> None:
    await hass.async_add_executor_job(_remove_copies, store.path)


async def async_load_or_set_aside(hass, store: Store, valid: Callable[[Any], bool]) -> Any:
    """The stored data, or None when there is none or it cannot be used.

    Home Assistant sets a file that is not JSON aside itself. This does the same
    for a file it cannot read and for JSON with a different content, so the next
    save never replaces it without a trace.
    """
    try:
        data = await store.async_load()
        if data is None or valid(data):
            return data
        reason = "unexpected content"
    except Exception as err:  # noqa: BLE001 - a small memory must not stop the integration
        reason = type(err).__name__
    aside = f"{store.path}.corrupt.{dt_util.utcnow().isoformat()}"
    try:
        await hass.async_add_executor_job(os.replace, store.path, aside)
    except OSError as err:
        reported = hass.data.setdefault(NOT_SET_ASIDE, set())
        if store.path not in reported:
            reported.add(store.path)
            _LOGGER.warning("Automation Analyzer: %s cannot be used (%s) and could not be set aside: %s",
                            store.path, reason, err)
    else:
        hass.data.get(NOT_SET_ASIDE, set()).discard(store.path)
        _LOGGER.warning("Automation Analyzer: %s cannot be used (%s); it is kept as %s and a new one is started",
                        store.path, reason, aside)
    return None
