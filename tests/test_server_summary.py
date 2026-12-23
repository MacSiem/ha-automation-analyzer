"""The server summary must preserve measured counts without leaking raw traces."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
import importlib.util
from pathlib import Path
from types import SimpleNamespace
import unittest

from test_metrics import metrics


MODULE = Path(__file__).resolve().parents[1] / "custom_components/ha_automation_analyzer/summary.py"
SPEC = importlib.util.spec_from_file_location("ha_automation_analyzer_summary", MODULE)
assert SPEC and SPEC.loader
summary = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(summary)


class SummaryTests(unittest.TestCase):
    def test_live_core_datetime_timestamps_are_summarized(self) -> None:
        rows = [{
            "domain": "automation", "item_id": "test", "state": "stopped",
            "timestamp": {
                "start": datetime.fromisoformat("2026-09-27T10:00:00+02:00"),
                "finish": datetime.fromisoformat("2026-09-27T10:00:01+02:00"),
            },
        }]
        result = summary.summarize_traces(rows, datetime.fromisoformat("2026-09-27T11:00:00+02:00"), "Europe/Warsaw")
        self.assertEqual(result["execution_count"], 1)
        self.assertEqual(result["durations_ms"], [1000])

    def test_dst_fallback_counts_two_distinct_hours_in_one_local_day_and_redacts(self) -> None:
        rows = [
            {"domain": "automation", "item_id": "test", "run_id": "PRIVATE-RUN-ID", "trigger": "PRIVATE-TRIGGER", "state": "stopped", "script_execution": "finished", "timestamp": {"start": "2026-10-25T02:30:00+02:00", "finish": "2026-10-25T02:30:01+02:00"}},
            {"domain": "automation", "item_id": "test", "run_id": "PRIVATE-RUN-ID-2", "state": "stopped", "script_execution": "error", "timestamp": {"start": "2026-10-25T02:30:00+01:00", "finish": "2026-10-25T02:30:03+01:00"}},
            {"domain": "automation", "item_id": "test", "not_triggered": True, "state": "stopped", "script_execution": "finished", "timestamp": {"start": "2026-10-25T01:00:00+02:00", "finish": None}},
        ]
        result = summary.summarize_traces(rows, datetime.fromisoformat("2026-10-25T12:00:00+01:00"), "Europe/Warsaw")
        self.assertEqual(result["run_count"], 3)
        self.assertEqual(result["execution_count"], 2)
        self.assertEqual(result["by_automation"]["test"], {"trace_count": 2, "today_count": 2, "error_count": 1, "avg_execution_ms": 2000})
        self.assertEqual(result["daily_counts"][-1], {"date": "2026-10-25", "count": 2})
        self.assertEqual(result["durations_ms"], [1000, 3000])
        self.assertNotIn("PRIVATE", repr(result))

    def test_invalid_or_over_limit_input_fails_closed(self) -> None:
        now = datetime.fromisoformat("2026-09-27T08:00:00+02:00")
        with self.assertRaises(ValueError):
            summary.summarize_traces([{"domain": "automation", "item_id": "x", "timestamp": {"start": "bad"}}], now, "Europe/Warsaw")

    def test_over_limit_returns_bounded_most_recent_subset_marked_truncated(self) -> None:
        now = datetime.fromisoformat("2026-10-25T12:00:00+01:00")
        total = summary.MAX_RUNS + 25
        base = datetime.fromisoformat("2026-10-25T00:00:00+01:00")
        rows = [
            {"domain": "automation", "item_id": "old" if index < 25 else "new",
             "timestamp": {"start": base.replace(second=0) + timedelta(seconds=index),
                           "finish": base + timedelta(seconds=index, milliseconds=500)}}
            for index in range(total)
        ]
        result = summary.summarize_traces(rows, now, "Europe/Warsaw")
        self.assertIs(result["truncated"], True)
        self.assertEqual(result["total_run_count"], total)
        self.assertEqual(result["run_limit"], summary.MAX_RUNS)
        self.assertEqual(result["run_count"], summary.MAX_RUNS)
        self.assertNotIn("old", result["by_automation"])  # the 25 oldest are dropped
        self.assertEqual(result["by_automation"]["new"]["trace_count"], summary.MAX_RUNS)
        # Deterministic: independent of source order.
        self.assertEqual(result, summary.summarize_traces(list(reversed(rows)), now, "Europe/Warsaw"))

    def test_at_limit_is_not_truncated(self) -> None:
        now = datetime.fromisoformat("2026-10-25T12:00:00+01:00")
        row = {"domain": "automation", "item_id": "x", "timestamp": {"start": "2026-10-25T09:00:00+01:00", "finish": None}}
        result = summary.summarize_traces([row] * summary.MAX_RUNS, now, "Europe/Warsaw")
        self.assertIs(result["truncated"], False)
        self.assertEqual(result["total_run_count"], summary.MAX_RUNS)
        self.assertEqual(result["run_count"], summary.MAX_RUNS)

    def test_non_list_input_still_fails_closed(self) -> None:
        with self.assertRaises(ValueError):
            summary.summarize_traces(None, datetime.fromisoformat("2026-09-27T08:00:00+02:00"), "Europe/Warsaw")  # type: ignore[arg-type]


    def test_fall_back_fold_records_three_seconds_not_negative_wall_time(self) -> None:
        zone = ZoneInfo("Europe/Warsaw")
        start = datetime(2026, 10, 25, 2, 59, 58, tzinfo=zone, fold=0)
        finish = datetime(2026, 10, 25, 2, 0, 1, tzinfo=zone, fold=1)
        # Independent oracle: 00:59:58 UTC -> 01:00:01 UTC = 3000 ms.
        self.assertEqual((finish.astimezone(timezone.utc) -
                          start.astimezone(timezone.utc)).total_seconds(), 3)
        result = summary.summarize_traces([
            {"domain": "automation", "item_id": "dst", "script_execution": "finished",
             "timestamp": {"start": start, "finish": finish}}],
            datetime(2026, 10, 25, 12, tzinfo=zone), "Europe/Warsaw")
        self.assertEqual(result["execution_count"], 1)
        self.assertEqual(result["durations_ms"], [3000])
        self.assertEqual(result["by_automation"]["dst"]["avg_execution_ms"], 3000)
        self.assertEqual(result["daily_counts"][-1]["count"], 1)

    def test_spring_forward_fold_gives_real_three_second_duration(self) -> None:
        zone = ZoneInfo("Europe/Warsaw")
        start = datetime(2026, 3, 29, 1, 59, 59, tzinfo=zone)
        finish = datetime(2026, 3, 29, 3, 0, 2, tzinfo=zone)
        self.assertEqual((finish.astimezone(timezone.utc) -
                          start.astimezone(timezone.utc)).total_seconds(), 3)
        result = summary.summarize_traces([
            {"domain": "automation", "item_id": "spring",
             "timestamp": {"start": start, "finish": finish}}],
            datetime(2026, 3, 29, 12, tzinfo=zone), "Europe/Warsaw")
        self.assertEqual(result["durations_ms"], [3000])

    def test_fall_back_wall_forward_but_utc_backward_counts_without_duration(self) -> None:
        zone = ZoneInfo("Europe/Warsaw")
        start = datetime(2026, 10, 25, 2, 0, 1, tzinfo=zone, fold=1)
        finish = datetime(2026, 10, 25, 2, 59, 58, tzinfo=zone, fold=0)
        self.assertLess((finish.astimezone(timezone.utc) -
                         start.astimezone(timezone.utc)).total_seconds(), 0)
        result = summary.summarize_traces([
            {"domain": "automation", "item_id": "dst", "script_execution": "finished",
             "timestamp": {"start": start, "finish": finish}},
            {"domain": "automation", "item_id": "other", "script_execution": "finished",
             "timestamp": {"start": "2026-10-25T01:00:00+00:00", "finish": "2026-10-25T01:00:01+00:00"}}],
            datetime(2026, 10, 25, 12, tzinfo=zone), "Europe/Warsaw")
        # One run during which the clock went back must not hide the statistics of the others.
        self.assertEqual(result["execution_count"], 2)
        self.assertIsNone(result["by_automation"]["dst"]["avg_execution_ms"])
        self.assertEqual(result["durations_ms"], [1000])

    def test_summary_is_stable_when_source_order_changes(self) -> None:
        now = datetime.fromisoformat("2026-10-25T12:00:00+01:00")
        rows = [
            {"domain": "automation", "item_id": item, "timestamp": {"start": "2026-10-25T09:00:00+01:00", "finish": f"2026-10-25T09:00:0{seconds}+01:00"}}
            for item, seconds in [("z", 3), ("a", 1), ("z", 2)]
        ]
        first = summary.summarize_traces(rows, now, "Europe/Warsaw")
        second = summary.summarize_traces(list(reversed(rows)), now, "Europe/Warsaw")
        self.assertEqual(first, second)
        self.assertEqual(list(first["by_automation"]), ["a", "z"])
        self.assertEqual(first["durations_ms"], [1000, 2000, 3000])

    def test_empty_history_is_a_valid_zero_snapshot(self) -> None:
        result = summary.summarize_traces([], datetime(2026, 10, 25, tzinfo=timezone.utc), "Europe/Warsaw")
        self.assertEqual((result["run_count"], result["execution_count"]), (0, 0))
        self.assertEqual(result["by_automation"], {})
        self.assertEqual(result["durations_ms"], [])
        self.assertEqual(len(result["daily_counts"]), 14)
        self.assertTrue(all(day["count"] == 0 for day in result["daily_counts"]))

    def test_runs_of_automations_without_an_id_belong_to_nobody(self) -> None:
        # Home Assistant keeps them all under the key "None", never finished.
        def row(item_id, run_id):
            return {"domain": "automation", "item_id": item_id, "run_id": run_id, "script_execution": None,
                    "state": "running", "timestamp": {"start": "2026-10-20T10:00:00Z", "finish": None}}
        now = datetime(2026, 10, 20, 12, tzinfo=timezone.utc)
        result = summary.summarize_traces([row("None", "a"), row("None", "b"), row("own", "c")], now, "UTC")
        self.assertEqual(list(result["by_automation"]), ["own"])
        self.assertEqual((result["run_count"], result["execution_count"], result["total_run_count"]), (1, 1, 1))
        self.assertEqual(sum(day["count"] for day in result["daily_counts"]), 1)

    def test_only_a_stop_step_with_error_is_a_failed_stop(self) -> None:
        def run(*results):
            return {"trace": {f"action/{index}": [{"result": item}] for index, item in enumerate(results)}}
        self.assertTrue(summary.stopped_with_error(run({"delay": 1}, {"stop": "bad", "error": True})))
        for other in (run({"stop": "fine", "error": False}), run({"result": False}), run({"wait": {}, "timeout": True}),
                      {"trace": {}}, {}, None):
            self.assertFalse(summary.stopped_with_error(other), other)

    def test_running_trace_does_not_invent_zero_duration(self) -> None:
        zone = ZoneInfo("Europe/Warsaw")
        result = summary.summarize_traces([
            {"domain": "automation", "item_id": "running", "script_execution": "running",
             "timestamp": {"start": datetime(2026, 10, 29, 10, 0, tzinfo=zone),
                           "finish": None}}],
            datetime(2026, 10, 29, 11, tzinfo=zone), "Europe/Warsaw")
        self.assertEqual(result["execution_count"], 1)
        self.assertEqual(result["durations_ms"], [])
        self.assertIsNone(result["by_automation"]["running"]["avg_execution_ms"])


class HealthScoreTests(unittest.TestCase):
    now = datetime(2026, 12, 8, 12, tzinfo=timezone.utc)

    def automation(self, name, value="on", last_triggered=None, **attributes):
        return SimpleNamespace(
            entity_id=f"automation.{name}",
            state=value,
            attributes={"last_triggered": last_triggered, "id": name, **attributes},
        )

    def trace(self, item_id, *, duration=None, execution="finished", **extra):
        start = self.now - timedelta(days=2)
        finish = start + timedelta(milliseconds=duration) if duration is not None else None
        return {
            "domain": "automation",
            "item_id": item_id,
            "script_execution": execution,
            "timestamp": {"start": start, "finish": finish},
            **extra,
        }

    def test_retained_errors_and_slow_runs_match_overview(self) -> None:
        states = [
            self.automation("old_failure", id="config-id"),
            self.automation("slow", id="slow"),
            self.automation("at_threshold", id="at_threshold"),
            self.automation("no_completed_duration", id="no_completed_duration"),
        ]
        traces = [
            self.trace("config-id", duration=2, execution="error", state="stopped"),
            self.trace("slow", duration=801, state="stopped"),
            self.trace("at_threshold", duration=800, state="stopped"),
            self.trace("no_completed_duration", state="running", execution="running"),
            self.trace("no_completed_duration", duration=60_000, execution="error", not_triggered=True),
            self.trace("removed", duration=60_000, execution="error"),
        ]
        trace_summary = summary.summarize_traces(traces, self.now, "UTC")
        # One retained error and one average over 800 ms among four automations.
        self.assertEqual(metrics.calculate_health_score(states, trace_summary, self.now), 91)

    def test_state_penalties_and_unavailable_cap_match_overview(self) -> None:
        old = self.now - timedelta(days=31)
        cutoff = self.now - timedelta(days=30)
        states = [
            self.automation("disabled", "off", old),
            self.automation("unknown", "unknown", old),
            self.automation("unavailable", "unavailable"),
            self.automation("stale", "on", old),
            self.automation("never"),
        ]
        now = self.now.replace(microsecond=999)
        # 5.3.6: a run without any trace would leave the score unknown.
        trace_summary = summary.summarize_traces(
            [self.trace(name, duration=5) for name in ("disabled", "stale", "cutoff")], now, "UTC")
        # 74 after the unavailable cap, then two stale penalties across five.
        self.assertEqual(metrics.calculate_health_score(states, trace_summary, now), 72)
        # The cutoff is exactly 30 days old at JavaScript Date's millisecond precision.
        at_cutoff = [self.automation("cutoff", "on", cutoff)]
        self.assertEqual(metrics.calculate_health_score(at_cutoff, trace_summary, now), 100)

    def test_rounds_half_up_like_the_overview(self) -> None:
        states = [self.automation("disabled", "off"), self.automation("enabled")]
        trace_summary = summary.summarize_traces([self.trace("enabled", duration=5)], self.now, "UTC")
        self.assertEqual(metrics.calculate_health_score(states, trace_summary, self.now), 93)

    def test_failed_summary_and_empty_automation_domain_have_no_score(self) -> None:
        states = [self.automation("enabled")]
        self.assertIsNone(metrics.calculate_health_score(states, None, self.now))
        # AA-SCN-1: nothing to rate is "no score", never a red 0.
        self.assertIsNone(metrics.calculate_health_score([], None, self.now))
        empty_summary = summary.summarize_traces([], self.now, "UTC")
        self.assertIsNone(metrics.calculate_health_score([], empty_summary, self.now))
        # 5.3.6: no run at all is nothing to rate either; one good run is.
        self.assertIsNone(metrics.calculate_health_score(states, empty_summary, self.now))
        trace_summary = summary.summarize_traces([self.trace("enabled", duration=5)], self.now, "UTC")
        self.assertEqual(metrics.calculate_health_score(states, trace_summary, self.now), 100)


if __name__ == "__main__":
    unittest.main()
