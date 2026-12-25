"""Automation health metrics computed from existing states and trace summaries."""

from __future__ import annotations

from collections import Counter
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


def untracked_count(states: Iterable[Any]) -> int:
    """Automations whose failed runs nobody can know: they have no ``id``.

    Home Assistant keeps the runs of all of them together, without saying whose
    run it was or how it ended. An unavailable automation does not run and is
    counted as a problem anyway.
    """
    count = 0
    for state in states:
        config_id = (getattr(state, "attributes", None) or {}).get("id")
        count += getattr(state, "state", None) not in UNAVAILABLE_STATES and not (isinstance(config_id, str) and config_id)
    return count


def unrecorded_ids(states: Iterable[Any], traces: Iterable[Any], since: datetime | None = None) -> set[str]:
    """Config IDs of automations whose latest run (since ``since``) left no trace.

    ``last_triggered`` says that it ran; how that run ended is then not known.
    Usual reasons: ``stored_traces: 0``, or traces lost when Home Assistant ended
    abruptly. A run sets ``last_triggered`` before it finishes, so a trace that
    finished earlier belongs to an older run. Read ``states`` before ``traces``:
    a run that starts in between is then never taken for a missing one.
    An automation that never ran has nothing to miss.
    """
    finished: dict[str, datetime | None] = {}
    for row in traces:
        if not isinstance(row, dict) or row.get("not_triggered") is True or not isinstance(row.get("item_id"), str):
            continue
        item_id, timestamp = row["item_id"], row.get("timestamp")
        # None: still running (or its end is not said), so it can be the latest run.
        end = _moment(timestamp.get("finish")) if isinstance(timestamp, dict) else None
        known = finished.get(item_id, end)
        finished[item_id] = None if end is None or known is None else max(end, known)
    missing = set()
    for state in states:
        attributes = getattr(state, "attributes", None) or {}
        config_id, last = attributes.get("id"), _moment(attributes.get("last_triggered"))
        if (not isinstance(config_id, str) or not config_id or last is None or (since is not None and last < since)
                or getattr(state, "state", None) in UNAVAILABLE_STATES):
            continue
        if config_id not in finished or (finished[config_id] is not None and finished[config_id] < last):
            missing.add(config_id)
    return missing


def errored_config_ids(
    traces: Iterable[Any], config_ids: set[str], now: datetime,
) -> set[str]:
    """Config IDs of current automations with a failed run in the last 24 hours."""
    now = now.astimezone(timezone.utc)
    errored: set[str] = set()
    window_start = now - ERROR_WINDOW
    for row in traces:
        # A run that failed before its first action (for example in a template of
        # its variables) has no result, only the error itself.
        if not isinstance(row, dict) or row.get("not_triggered") is True or (
                row.get("script_execution") != "error" and row.get("error") is None):
            continue
        item_id = row.get("item_id")
        # Traces of removed automations can outlive them; count current ones only.
        if item_id not in config_ids:
            continue
        timestamp = row.get("timestamp")
        start = _moment(timestamp.get("start")) if isinstance(timestamp, dict) else None
        if start is not None and window_start <= start <= now:
            errored.add(item_id)
    return errored


def problem_automations(
    states: Iterable[Any], traces: list[dict[str, Any]] | None, now: datetime,
) -> dict[str, Any]:
    """Automations with a problem, by the same rules as the counts.

    ``errors``: a failed run in the last 24 hours (``with_errors_24h``);
    ``unavailable``: state unavailable or unknown (``unavailable``). Both map
    entity_id to the friendly name. ``errors_known`` is False when the trace
    list could not be read, so errors are unknown rather than resolved;
    ``unsure`` holds the automations for which only that is true.
    """
    states = list(states)
    by_config_id: dict[str, str] = {}
    names: dict[str, str] = {}
    unavailable: dict[str, str] = {}
    for state in states:
        entity_id = getattr(state, "entity_id", None)
        if not isinstance(entity_id, str):
            continue
        attributes = getattr(state, "attributes", None) or {}
        name = attributes.get("friendly_name")
        names[entity_id] = name if isinstance(name, str) and name else entity_id
        config_id = attributes.get("id")
        if isinstance(config_id, str) and config_id:
            by_config_id[config_id] = entity_id
        if getattr(state, "state", None) in UNAVAILABLE_STATES:
            unavailable[entity_id] = names[entity_id]
    # Two automations with one name are told apart on the phone, as in the card.
    shared = {name for name, count in Counter(names.values()).items() if count > 1}
    for entity_id, name in names.items():
        if name in shared:
            names[entity_id] = f"{name} ({entity_id.partition('.')[2]})"
            if entity_id in unavailable:
                unavailable[entity_id] = names[entity_id]
    errors: dict[str, str] = {}
    if traces is not None:
        for config_id in errored_config_ids(traces, set(by_config_id), now):
            entity_id = by_config_id[config_id]
            errors[entity_id] = names[entity_id]
    unsure = {by_config_id[config_id] for config_id in unrecorded_ids(states, traces, now - ERROR_WINDOW)
              } if traces is not None else set()
    return {"errors": errors, "unavailable": unavailable, "errors_known": traces is not None, "unsure": unsure}


def summarize_automations(
    states: Iterable[Any], traces: list[dict[str, Any]] | None, now: datetime,
) -> dict[str, int | None]:
    """Count automations by state and by recent errors in retained traces.

    ``states`` are Home Assistant ``State`` objects of the automation domain.
    ``traces`` are trace summaries (``trace.as_short_dict()``) or ``None`` when
    the trace list could not be read; the error count is then ``None``. It is
    ``None`` too when no error was found but some automations have no ``id`` or
    left no trace of their latest run in that time.
    """
    states = list(states)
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
        with_errors = len(errored_config_ids(traces, config_ids, now))
        if not with_errors and (untracked_count(states) or unrecorded_ids(states, traces, now - ERROR_WINDOW)):
            with_errors = None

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
    """Apply the Overview weights to all current automations and retained traces.

    None means "no score": there is nothing to rate (no automations, or none has
    run), the trace evidence is unavailable or covers only the newest runs, or
    some automations have no ``id`` or no trace of their latest run
    (``unrecorded``), so that their failed runs are not known. It is never
    reported as 0, and never as 100.
    """
    if not states:
        return None
    if trace_summary is None or trace_summary.get("truncated") or untracked_count(states):
        return None
    unrecorded = trace_summary.get("unrecorded", ())
    rated = False

    by_automation = trace_summary["by_automation"]
    stale_before = _millisecond_precision(now.astimezone(timezone.utc)) - timedelta(days=STALE_DAYS)
    disabled = unavailable = failed = slow = stale = 0
    for state in states:
        value = state.state
        attributes = state.attributes
        # Only an unavailable one can be without an id here; never take another one's traces.
        config_id = attributes.get("id")
        stats = by_automation.get(config_id, {}) if config_id else {}
        average = stats.get("avg_execution_ms")
        last_triggered = _moment(attributes.get("last_triggered"))
        if value not in UNAVAILABLE_STATES and last_triggered is not None and (not stats or config_id in unrecorded):
            return None
        rated = rated or bool(stats) or value in UNAVAILABLE_STATES
        disabled += value == "off"
        unavailable += value in UNAVAILABLE_STATES
        failed += stats.get("error_count", 0) > 0
        slow += average is not None and average > 800
        if value != "off" and last_triggered is not None:
            stale += _millisecond_precision(last_triggered) < stale_before

    if not rated:
        return None
    total = len(states)
    score = 100 - (disabled / total) * 15
    if unavailable:
        score = min(score - (unavailable / total) * 40, 74)
    score -= (failed / total) * 25
    score -= (slow / total) * 10
    score -= (stale / total) * 5
    if failed:
        score = min(score, 99)  # never 100 beside a known failed run
    # Math.round rounds half up, while Python's round rounds ties to even.
    whole = floor(score)
    return max(0, whole + (score - whole >= 0.5))
