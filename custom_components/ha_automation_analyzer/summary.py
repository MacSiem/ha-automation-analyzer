"""Bounded, privacy-minimized summaries of retained Home Assistant traces."""

from __future__ import annotations

import heapq
from datetime import datetime, timedelta, timezone, tzinfo
from typing import Any
from zoneinfo import ZoneInfo

MAX_RUNS = 5000
MAX_DURATION_MS = 300_000
# Home Assistant keeps the runs of every automation without an ``id`` under this
# one key, never finished: it is not known whose run it was or how it ended.
NO_ID = "None"
_OLDEST = datetime.min.replace(tzinfo=timezone.utc)


def _timestamp(value: Any) -> datetime:
    if isinstance(value, datetime):
        parsed = value
    elif isinstance(value, str):
        try:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError as error:
            raise ValueError("invalid_trace_timestamp") from error
    else:
        raise ValueError("invalid_trace_timestamp")
    if parsed.tzinfo is None:
        raise ValueError("invalid_trace_timestamp")
    return parsed


def _recency_key(row: Any) -> tuple[datetime, str, str]:
    """Sort key, newest run last. Unreadable rows sort oldest so they are dropped first."""
    try:
        start = _timestamp(row["timestamp"]["start"]).astimezone(timezone.utc)
    except (KeyError, TypeError, ValueError, OverflowError):
        start = _OLDEST
    item_id = row.get("item_id") if isinstance(row, dict) else None
    run_id = row.get("run_id") if isinstance(row, dict) else None
    return (start, item_id if isinstance(item_id, str) else "", run_id if isinstance(run_id, str) else "")


def stopped_with_error(extended: Any) -> bool:
    """Whether a run ended at a ``stop`` action with ``error: true``.

    Home Assistant reports such a run only as "aborted", exactly like a condition
    that was not met or a wait that timed out. The step itself tells them apart.
    """
    steps = extended.get("trace") if isinstance(extended, dict) else None
    for elements in steps.values() if isinstance(steps, dict) else ():
        for element in elements if isinstance(elements, list) else ():
            result = element.get("result") if isinstance(element, dict) else None
            if isinstance(result, dict) and "stop" in result and result.get("error") is True:
                return True
    return False


def summarize_traces(rows: list[dict[str, Any]], now: datetime, time_zone: str | tzinfo) -> dict[str, Any]:
    """Return only counts/durations needed by the card, never raw trace fields.

    With more than MAX_RUNS retained runs the summary covers only the MAX_RUNS
    most recent ones (by start time; ties broken by item id and run id so the
    result does not depend on source order) and reports ``truncated: true``
    with ``total_run_count`` and ``run_limit``. Selection keeps just MAX_RUNS
    row references, never a sorted copy of the whole list.

    Home Assistant passes its loaded time zone: a zone name is read from disk,
    which must not happen in the event loop.
    """
    if not isinstance(rows, list) or now.tzinfo is None:
        raise ValueError("trace_summary_limit_or_time")
    rows = [row for row in rows if not (isinstance(row, dict) and row.get("item_id") == NO_ID)]
    total_runs = len(rows)
    truncated = total_runs > MAX_RUNS
    if truncated:
        rows = [rows[index] for index in heapq.nlargest(
            MAX_RUNS, range(total_runs), key=lambda index: _recency_key(rows[index]))]
    zone = ZoneInfo(time_zone) if isinstance(time_zone, str) else time_zone
    today = now.astimezone(zone).date()
    days = [(today - timedelta(days=13 - index)).isoformat() for index in range(14)]
    daily = dict.fromkeys(days, 0)
    totals: dict[str, dict[str, Any]] = {}
    durations: list[int] = []
    execution_count = 0

    for row in rows:
        if not isinstance(row, dict) or row.get("domain") != "automation":
            raise ValueError("invalid_trace_identity")
        item_id = row.get("item_id")
        if not isinstance(item_id, str) or not item_id or len(item_id) > 255:
            raise ValueError("invalid_trace_identity")
        timestamp = row.get("timestamp")
        if not isinstance(timestamp, dict):
            raise ValueError("invalid_trace_timestamp")
        # Normalize before comparing/subtracting. Python compares two datetimes
        # with the same ZoneInfo by wall clock and ignores their DST fold.
        start = _timestamp(timestamp.get("start")).astimezone(timezone.utc)
        finish = (
            _timestamp(timestamp["finish"]).astimezone(timezone.utc)
            if timestamp.get("finish") is not None else None
        )
        if finish is not None and finish < start:
            # The clock went back during the run: the run counts, its duration is unknown.
            finish = None
        if row.get("not_triggered") is True:
            continue
        execution_count += 1
        stats = totals.setdefault(item_id, {"trace_count": 0, "today_count": 0, "error_count": 0, "avg_execution_ms": None, "_durations": []})
        stats["trace_count"] += 1
        local_day = start.astimezone(zone).date().isoformat()
        if local_day == today.isoformat():
            stats["today_count"] += 1
        if local_day in daily:
            daily[local_day] += 1
        # Failed before its first action: no result, only the error itself.
        if row.get("script_execution") == "error" or row.get("error") is not None:
            stats["error_count"] += 1
        if finish is not None:
            duration = round((finish - start).total_seconds() * 1000)
            if 0 <= duration < MAX_DURATION_MS:
                stats["_durations"].append(duration)
                durations.append(duration)

    for stats in totals.values():
        values = stats.pop("_durations")
        if values:
            stats["avg_execution_ms"] = round(sum(values) / len(values))

    return {
        "schema": "aa-trace-summary-v1",
        "run_count": len(rows),
        "total_run_count": total_runs,
        "run_limit": MAX_RUNS,
        "truncated": truncated,
        "execution_count": execution_count,
        "by_automation": dict(sorted(totals.items())),
        "daily_counts": [{"date": day, "count": count} for day, count in daily.items()],
        "durations_ms": sorted(durations),
    }
