"""The retained automation runs of Home Assistant, with every failed run marked."""

from __future__ import annotations

import asyncio
from typing import Any

from homeassistant.components.trace.util import async_get_trace
from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .summary import stopped_with_error

# hass.data: {run_id: ended at a stop with an error} of the runs opened before.
OPENED = f"{DOMAIN}_opened_runs"
BATCH = 100


async def async_mark_stop_errors(hass: HomeAssistant, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The same rows; a run that ended at ``stop`` with ``error: true`` counts as an error.

    Only "aborted" runs are opened, in memory, and nothing of them is passed on.
    Home Assistant's own rows are never changed. A finished run does not change,
    so each is opened once; after every BATCH opened ones Home Assistant may go on.
    """
    marked = []
    before, opened, reads = hass.data.get(OPENED, {}), {}, 0
    for row in rows:
        if isinstance(row, dict) and row.get("script_execution") == "aborted":
            run_id = row.get("run_id")
            failed = before.get(run_id)
            if failed is None:
                reads += 1
                if reads % BATCH == 0:
                    await asyncio.sleep(0)
                try:
                    failed = stopped_with_error(await async_get_trace(hass, f"automation.{row['item_id']}", run_id))
                except KeyError:  # replaced by a newer run meanwhile
                    failed = False
            opened[run_id] = failed
            if failed:
                row = {**row, "script_execution": "error"}
        marked.append(row)
    hass.data[OPENED] = opened  # runs Home Assistant no longer keeps are forgotten
    return marked
