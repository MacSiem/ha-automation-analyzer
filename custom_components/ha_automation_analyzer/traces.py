"""The retained automation runs of Home Assistant, with every failed run marked."""

from __future__ import annotations

from typing import Any

from homeassistant.components.trace.util import async_get_trace
from homeassistant.core import HomeAssistant

from .summary import stopped_with_error


async def async_mark_stop_errors(hass: HomeAssistant, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The same rows; a run that ended at ``stop`` with ``error: true`` counts as an error.

    Only "aborted" runs are opened, in memory, and nothing of them is passed on.
    Home Assistant's own rows are never changed.
    """
    marked = []
    for row in rows:
        if isinstance(row, dict) and row.get("script_execution") == "aborted":
            try:
                extended = await async_get_trace(hass, f"automation.{row['item_id']}", row["run_id"])
            except KeyError:  # replaced by a newer run meanwhile
                extended = None
            if stopped_with_error(extended):
                row = {**row, "script_execution": "error"}
        marked.append(row)
    return marked
