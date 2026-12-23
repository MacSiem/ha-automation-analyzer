"""Periodic, count-only automation health summary."""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.components.trace.util import async_list_traces, async_restore_traces
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL, DOMAIN, EVENT_UPDATED, RESTRICTED_OPTIONS
from .metrics import PUBLIC_COUNT_KEYS, calculate_health_score, problem_automations, summarize_automations, unrecorded_ids
from .notifications import ProblemNotifier
from .summary import summarize_traces
from .traces import async_mark_stop_errors

_LOGGER = logging.getLogger(__name__)
UPDATE_INTERVAL = timedelta(minutes=5)


class AutomationAnalyzerCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Summarize automation states for shared consumers every few minutes."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        super().__init__(
            hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=UPDATE_INTERVAL,
        )
        self._published: dict[str, Any] | None = None
        self.restricted: dict[str, int | None] = {}
        # True when the score is enabled but cannot be given (nothing to rate, or
        # some runs are not known): the sensor is then "unknown", not unavailable.
        self.health_not_applicable = False
        # True when the traces were read, but some automations have no id or no
        # trace of their latest run: no error found is then "unknown", not 0 and
        # not "no problem".
        self.errors_partial = False
        self._options = entry.options
        # When the counts were last computed; read by the last analysis sensor.
        self.last_analysis: datetime | None = None
        # 5.3.5: one HA notification for automations with a new problem.
        self.notifier = ProblemNotifier(
            hass, entry.options, panel=bool(entry.options.get(CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL)))

    @property
    def errors_shared(self) -> bool:
        return bool(self._options.get(RESTRICTED_OPTIONS["automations_with_errors"], False))

    async def _async_setup(self) -> None:
        # Core saves its in-memory traces on shutdown. Restore existing traces
        # at setup even if no administrator opens the card in this session.
        try:
            await async_restore_traces(self.hass)
        except Exception:  # noqa: BLE001 - shared counts are independent of trace storage
            _LOGGER.debug("Automation traces could not be restored")
        await self.notifier.async_load()

    async def _async_update_data(self) -> dict[str, Any]:
        if not self.hass.is_running:
            # Automations are still loading: 0 (or every one unavailable) would be
            # false and could start the user's own automations. No counts until then.
            self.restricted = {}
            self.health_not_applicable = self.errors_partial = False
            return {}
        now = dt_util.utcnow()
        states = self.hass.states.async_all("automation")
        # Withhold restricted metrics from shared HA state and events even when
        # their registry entries are enabled. The admin trace API is independent.
        traces = None
        notify = self.notifier.config["enabled"]
        if notify or any(self._options.get(RESTRICTED_OPTIONS[key], False) for key in ("health_score", "automations_with_errors")):
            try:
                traces = await async_mark_stop_errors(
                    self.hass, await async_list_traces(self.hass, "automation", None))
            except Exception:  # noqa: BLE001 - unrelated metrics remain available
                _LOGGER.debug("Automation trace summaries unavailable")
        summary = summarize_automations(states, traces, now)
        self.errors_partial = traces is not None and summary["with_errors_24h"] is None
        self.restricted = {
            "disabled_automations": summary["disabled"] if self._options.get(RESTRICTED_OPTIONS["disabled_automations"], False) else None,
            "automations_with_errors": summary["with_errors_24h"] if self._options.get(RESTRICTED_OPTIONS["automations_with_errors"], False) else None,
        }
        self.health_not_applicable = False
        if self._options.get(RESTRICTED_OPTIONS["health_score"], False):
            try:
                trace_summary = {
                    **summarize_traces(traces, now, dt_util.get_default_time_zone()),
                    "unrecorded": unrecorded_ids(states, traces),
                } if states and traces is not None else None
                score = self.restricted["health_score"] = calculate_health_score(states, trace_summary, now)
                self.health_not_applicable = score is None and (not states or traces is not None)
            except Exception:  # noqa: BLE001 - malformed traces do not affect other sensors
                _LOGGER.debug("Automation health score unavailable")
        counts = {key: summary[key] for key in PUBLIC_COUNT_KEYS}
        self.last_analysis = now
        if self._published is not None and counts != self._published:
            self.hass.bus.async_fire(EVENT_UPDATED, dict(counts))
        self._published = counts
        # Names go only to the chosen phones; entity states keep counts only.
        try:
            problems = problem_automations(states, traces, now) if notify else {}
        except Exception:  # noqa: BLE001 - notifications never break the counts
            _LOGGER.exception("Automation Analyzer problem list failed")
        else:
            await self.notifier.async_evaluate(problems)
        return counts
