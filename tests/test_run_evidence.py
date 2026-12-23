"""One table for the integration and the card: what may be said for each state of the traces.

tests/fixtures/run-evidence.json holds the states and the expected words, colour,
sensors and announcements. The card uses it in tests/v536-evidence.test.mjs, real
Home Assistant entities in tests_ha/test_evidence_536.py.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from test_metrics import metrics
from test_server_summary import summary

ROWS = json.loads((Path(__file__).parent / "fixtures/run-evidence.json").read_text(encoding="utf-8"))["rows"]
NOW = datetime(2026, 12, 23, 12, tzinfo=timezone.utc)


def states_of(row, now=NOW):
    return [SimpleNamespace(entity_id=f"automation.{name}", state=item["state"], attributes={
        **({"id": name} if item["id"] else {}), "friendly_name": name,
        "last_triggered": None if item["ran"] is None else now - timedelta(hours=item["ran"])})
        for name, item in row["automations"].items()]


def traces_of(row, now=NOW):
    """As Home Assistant lists them, a failed stop already marked by traces.py."""
    out = []
    for name, item in row["automations"].items():
        for index, run in enumerate(item["traces"]):
            start = now - timedelta(hours=run["hours"], milliseconds=1)
            running = run.get("running", False)
            out.append({
                "domain": "automation", "item_id": name if item["id"] else "None", "run_id": f"{name}{index}",
                "state": "running" if running else "stopped",
                "script_execution": "error" if run.get("stop_error") else run["execution"],
                "timestamp": {"start": start, "finish": None if running else start + timedelta(milliseconds=21)},
                **{key: run[key] for key in ("error", "not_triggered") if key in run}})
    return out


def summary_of(row):
    with patch.object(summary, "MAX_RUNS", row.get("limit", summary.MAX_RUNS)):
        result = summary.summarize_traces(traces_of(row), NOW, "UTC")
    result["unrecorded"] = sorted(metrics.unrecorded_ids(states_of(row), traces_of(row)))
    return result


def answer(row):
    return {key: value for key, value in summary_of(row).items() if key != "daily_counts"}


class RunEvidenceTests(unittest.TestCase):
    def test_entities_and_announcements_follow_the_table(self) -> None:
        for row in ROWS:
            with self.subTest(row["name"]):
                states, traces, expected = states_of(row), traces_of(row), row["entities"]
                score = metrics.calculate_health_score(states, summary_of(row), NOW)
                self.assertEqual("unknown" if score is None else str(score), expected["score"])
                errors = metrics.summarize_automations(states, traces, NOW)["with_errors_24h"]
                self.assertEqual("unknown" if errors is None else str(errors), expected["errors"])
                problems = metrics.problem_automations(states, traces, NOW)
                self.assertEqual(sorted(key.partition(".")[2] for key in {**problems["errors"], **problems["unavailable"]}),
                                 expected["notify"], "only known problems are announced")

    def test_the_card_is_tested_with_the_answer_of_the_integration(self) -> None:
        for row in ROWS:
            with self.subTest(row["name"]):
                self.assertEqual(json.loads(json.dumps(answer(row))), row["summary"])

    def test_a_run_that_starts_after_the_states_were_read_is_not_missing(self) -> None:
        state = SimpleNamespace(state="on", attributes={"id": "a", "last_triggered": NOW - timedelta(hours=2)})
        newer = {"item_id": "a", "timestamp": {"start": NOW.isoformat(), "finish": NOW.isoformat()}}
        self.assertEqual(metrics.unrecorded_ids([state], [newer]), set())


if __name__ == "__main__":
    unittest.main()
