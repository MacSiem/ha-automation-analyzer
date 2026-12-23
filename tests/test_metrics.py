"""Integration sensors count only what HA states and retained traces prove."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import importlib.util
from pathlib import Path
from types import SimpleNamespace
import unittest

MODULE = Path(__file__).resolve().parents[1] / "custom_components/ha_automation_analyzer/metrics.py"
SPEC = importlib.util.spec_from_file_location("ha_automation_analyzer_metrics", MODULE)
assert SPEC and SPEC.loader
metrics = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(metrics)

NOW = datetime(2026, 12, 4, 12, 0, tzinfo=timezone.utc)


def state(value, config_id=None, last_triggered=None):
    attributes = {"last_triggered": last_triggered}
    if config_id is not None:
        attributes["id"] = config_id
    return SimpleNamespace(state=value, attributes=attributes)


def trace(item_id, execution, start):
    return {"domain": "automation", "item_id": item_id, "script_execution": execution,
            "timestamp": {"start": start, "finish": None}}


class MetricsTests(unittest.TestCase):
    def test_state_categories_and_stale_threshold(self) -> None:
        states = [
            state("on", "fresh", NOW - timedelta(days=29)),
            state("on", "old", NOW - timedelta(days=31)),
            state("on", "never", None),
            state("on", "iso", (NOW - timedelta(days=45)).isoformat()),
            state("off", "off", None),
            state("unavailable", "broken", None),
            state("unknown", "unknown", None),
        ]
        result = metrics.summarize_automations(states, [], NOW)
        self.assertEqual(result, {"automations": 7, "with_errors_24h": 0, "not_triggered_30d": 3,
                                  "unavailable": 2, "disabled": 1})

    def test_errors_count_distinct_current_automations_in_the_last_24_hours(self) -> None:
        states = [state("on", "a", NOW), state("on", "b", NOW), state("on", "c", NOW)]
        traces = [
            trace("a", "error", NOW - timedelta(hours=1)),
            trace("a", "error", NOW - timedelta(hours=2)),
            trace("b", "error", (NOW - timedelta(hours=23)).isoformat()),
            trace("c", "error", NOW - timedelta(hours=25)),
            trace("c", "finished", NOW - timedelta(minutes=5)),
            trace("removed", "error", NOW - timedelta(minutes=5)),
            trace("a", "error", "not-a-time"),
            "not-a-row",
        ]
        result = metrics.summarize_automations(states, traces, NOW)
        self.assertEqual(result["with_errors_24h"], 2)

    def test_unreadable_traces_leave_the_error_count_unknown(self) -> None:
        result = metrics.summarize_automations([state("on", "a", NOW)], None, NOW)
        self.assertIsNone(result["with_errors_24h"])
        self.assertEqual(result["automations"], 1)

    def test_result_contains_counts_only(self) -> None:
        result = metrics.summarize_automations(
            [state("on", "private-id", None)], [trace("private-id", "error", NOW)], NOW)
        self.assertEqual(tuple(result), metrics.COUNT_KEYS)
        self.assertNotIn("private-id", repr(result))


class ProblemAutomationsTest(unittest.TestCase):
    """5.3.5: notifications name the automations behind the existing counts."""

    def test_names_follow_the_error_and_unavailable_counts(self):
        def named(entity_id, value, config_id, name=None):
            item = state(value, config_id)
            item.entity_id = entity_id
            if name:
                item.attributes["friendly_name"] = name
            return item

        states = [
            named("automation.hall", "on", "hall", "Hall light"),
            named("automation.porch", "unavailable", "porch", "Porch"),
            named("automation.gate", "unknown", None),
            named("automation.old", "on", "old", "Old"),
        ]
        recent = (NOW - timedelta(hours=1)).isoformat()
        traces = [
            trace("hall", "error", recent),
            trace("old", "error", (NOW - timedelta(hours=25)).isoformat()),
            trace("removed", "error", recent),
            trace("porch", "finished", recent),
        ]
        problems = metrics.problem_automations(states, traces, NOW)
        self.assertEqual(problems, {
            "errors": {"automation.hall": "Hall light"},
            "unavailable": {"automation.porch": "Porch", "automation.gate": "automation.gate"},
            "errors_known": True, "unsure": set(),
        })
        counts = metrics.summarize_automations(states, traces, NOW)
        self.assertEqual(len(problems["errors"]), counts["with_errors_24h"])
        self.assertEqual(len(problems["unavailable"]), counts["unavailable"])
        unknown = metrics.problem_automations(states, None, NOW)
        self.assertEqual(unknown["errors"], {})
        self.assertFalse(unknown["errors_known"])

    def test_equal_names_are_told_apart_on_the_phone(self):
        states = []
        for item, name in (("porch", "Porch"), ("porch_2", "Porch"), ("hall", "Hall")):
            entity = state("unavailable", item)
            entity.entity_id = f"automation.{item}"
            entity.attributes["friendly_name"] = name
            states.append(entity)
        self.assertEqual(metrics.problem_automations(states, [], NOW)["unavailable"], {
            "automation.porch": "Porch (porch)", "automation.porch_2": "Porch (porch_2)", "automation.hall": "Hall"})

    def test_score_does_not_borrow_traces_for_an_automation_without_an_id(self):
        item = state("on", None, NOW)
        item.entity_id = "automation.porch"
        other = {"by_automation": {"porch": {"error_count": 3, "avg_execution_ms": 5000}}}
        # 5.3.6: nothing is known about its runs, so there is no score instead of 100.
        self.assertIsNone(metrics.calculate_health_score([item], other, NOW))

    def test_automations_without_an_id_leave_errors_and_score_unknown(self):
        clean = {"by_automation": {"a": {"error_count": 0, "avg_execution_ms": 5}}}
        fine = [trace("a", "finished", NOW)]
        none, own, broken = state("on", None, NOW), state("on", "a", NOW), state("unavailable", None, NOW)
        failed = [trace("a", "error", NOW - timedelta(hours=1))]
        for states in ([none], [none, none], [own, none], [state("off", None, NOW), own]):
            self.assertIsNone(metrics.summarize_automations(states, fine, NOW)["with_errors_24h"])
            self.assertIsNone(metrics.calculate_health_score(states, clean, NOW))
        # A known failed run is still said; an unavailable automation has no runs to miss.
        self.assertEqual(metrics.summarize_automations([own, none], failed, NOW)["with_errors_24h"], 1)
        self.assertEqual(metrics.summarize_automations([own, broken], fine, NOW)["with_errors_24h"], 0)
        self.assertEqual(metrics.calculate_health_score([own, broken], clean, NOW), 74)


if __name__ == "__main__":
    unittest.main()
