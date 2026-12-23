"""Load a small Store file; a damaged one is kept aside instead of being overwritten."""

from __future__ import annotations

from collections.abc import Callable
import logging
import os
from typing import Any

from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

_LOGGER = logging.getLogger(__name__)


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
        _LOGGER.warning("Automation Analyzer: %s cannot be used (%s) and could not be set aside: %s",
                        store.path, reason, err)
    else:
        _LOGGER.warning("Automation Analyzer: %s cannot be used (%s); it is kept as %s and a new one is started",
                        store.path, reason, aside)
    return None
