"""Automation health counts computed from data Home Assistant already holds.

Only the automation states and the trace summaries already kept by the trace
integration are read. The result contains counts only, never names, entity IDs
or trace content.
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime, timedelta, timezone
from typing import Any

STALE_DAYS = 30
ERROR_WINDOW = timedelta(hours=24)
UNAVAILABLE_STATES = frozenset({"unavailable", "unknown"})
COUNT_KEYS = ("automations", "with_errors_24h", "not_triggered_30d", "unavailable", "disabled")


def _moment(value: Any) -> datetime | None:
    """Return an aware datetime for a datetime/ISO value, otherwise None."""
    if isinstance(value, datetime):
        parsed = value
    elif isinstance(value, str) and value:
        try:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return None
    else:
        return None
    if parsed.tzinfo is None:
        return None
    return parsed.astimezone(timezone.utc)


def summarize_automations(
    states: Iterable[Any], traces: list[dict[str, Any]] | None, now: datetime,
) -> dict[str, int | None]:
    """Count automations by state and by recent errors in retained traces.

    ``states`` are Home Assistant ``State`` objects of the automation domain.
    ``traces`` are trace summaries (``trace.as_short_dict()``) or ``None`` when
    the trace list could not be read; the error count is then ``None``.
    """
    now = now.astimezone(timezone.utc)
    stale_before = now - timedelta(days=STALE_DAYS)
    total = disabled = unavailable = stale = 0
    config_ids: set[str] = set()
    for state in states:
        total += 1
        value = getattr(state, "state", None)
        attributes = getattr(state, "attributes", None) or {}
        config_id = attributes.get("id")
        if isinstance(config_id, str) and config_id:
            config_ids.add(config_id)
        if value == "off":
            disabled += 1
        elif value in UNAVAILABLE_STATES:
            unavailable += 1
        elif value == "on":
            last_triggered = _moment(attributes.get("last_triggered"))
            if last_triggered is None or last_triggered < stale_before:
                stale += 1

    with_errors: int | None = None
    if traces is not None:
        errored: set[str] = set()
        window_start = now - ERROR_WINDOW
        for row in traces:
            if not isinstance(row, dict) or row.get("script_execution") != "error":
                continue
            item_id = row.get("item_id")
            # Traces of removed automations can outlive them; count current ones only.
            if item_id not in config_ids:
                continue
            timestamp = row.get("timestamp")
            start = _moment(timestamp.get("start")) if isinstance(timestamp, dict) else None
            if start is not None and window_start <= start <= now:
                errored.add(item_id)
        with_errors = len(errored)

    return {
        "automations": total,
        "with_errors_24h": with_errors,
        "not_triggered_30d": stale,
        "unavailable": unavailable,
        "disabled": disabled,
    }
