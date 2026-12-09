"""Automation health metrics computed from existing states and trace summaries."""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from datetime import datetime, timedelta, timezone
from math import floor
from typing import Any

STALE_DAYS = 30
ERROR_WINDOW = timedelta(hours=24)
UNAVAILABLE_STATES = frozenset({"unavailable", "unknown"})
COUNT_KEYS = ("automations", "with_errors_24h", "not_triggered_30d", "unavailable", "disabled")
PUBLIC_COUNT_KEYS = ("automations", "not_triggered_30d", "unavailable")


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


def _millisecond_precision(moment: datetime) -> datetime:
    return moment.replace(microsecond=moment.microsecond // 1000 * 1000)


def calculate_health_score(
    states: Sequence[Any], trace_summary: dict[str, Any] | None, now: datetime,
) -> int | None:
    """Apply the Overview weights to all current automations and retained traces."""
    if not states:
        return 0
    if trace_summary is None:
        return None

    by_automation = trace_summary["by_automation"]
    stale_before = _millisecond_precision(now.astimezone(timezone.utc)) - timedelta(days=STALE_DAYS)
    disabled = unavailable = failed = slow = stale = 0
    for state in states:
        value = state.state
        attributes = state.attributes
        config_id = attributes.get("id") or state.entity_id.partition(".")[2]
        stats = by_automation.get(config_id, {})
        average = stats.get("avg_execution_ms")
        last_triggered = _moment(attributes.get("last_triggered"))
        disabled += value == "off"
        unavailable += value in UNAVAILABLE_STATES
        failed += stats.get("error_count", 0) > 0
        slow += average is not None and average > 800
        if value != "off" and last_triggered is not None:
            stale += _millisecond_precision(last_triggered) < stale_before

    total = len(states)
    score = 100 - (disabled / total) * 15
    if unavailable:
        score = min(score - (unavailable / total) * 40, 74)
    score -= (failed / total) * 25
    score -= (slow / total) * 10
    score -= (stale / total) * 5
    # Math.round rounds half up, while Python's round rounds ties to even.
    whole = floor(score)
    return max(0, whole + (score - whole >= 0.5))
