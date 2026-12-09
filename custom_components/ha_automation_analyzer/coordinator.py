"""Periodic, count-only automation health summary."""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.components.trace.util import async_list_traces
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import DOMAIN, EVENT_UPDATED, HEALTH_SCORE_KEY
from .metrics import calculate_health_score, summarize_automations
from .summary import summarize_traces

_LOGGER = logging.getLogger(__name__)
UPDATE_INTERVAL = timedelta(minutes=5)


class AutomationAnalyzerCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Read automation states and retained trace summaries every few minutes."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        super().__init__(
            hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=UPDATE_INTERVAL,
        )
        self._published: dict[str, Any] | None = None
        self._health_score_unique_id = f"{entry.entry_id}_{HEALTH_SCORE_KEY}"
        # Keep the opt-in sensor value out of the counts shared with other consumers.
        self.health_score: int | None = None
        # When the counts were last computed; read by the last analysis sensor.
        self.last_analysis: datetime | None = None

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            traces = await async_list_traces(self.hass, "automation", None)
        except Exception:  # noqa: BLE001 - state counts stay useful without traces
            _LOGGER.debug("Automation trace summaries unavailable")
            traces = None
        now = dt_util.utcnow()
        states = self.hass.states.async_all("automation")
        counts = summarize_automations(states, traces, now)
        self.health_score = self._get_health_score(states, traces, now)
        self.last_analysis = now
        # Before startup completes automations are still loading; only compare
        # counts observed while Home Assistant is running.
        if self.hass.is_running:
            if self._published is not None and counts != self._published:
                self.hass.bus.async_fire(EVENT_UPDATED, dict(counts))
            self._published = counts
        return counts

    def _get_health_score(
        self, states: list[State], traces: list[dict[str, Any]] | None, now: datetime,
    ) -> int | None:
        if not self.hass.is_running:
            return None
        registry = er.async_get(self.hass)
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, self._health_score_unique_id)
        if entity_id is None:
            return None
        entity = registry.async_get(entity_id)
        if entity is None or entity.disabled:
            return None

        try:
            summary = (
                summarize_traces(traces, now, self.hass.config.time_zone)
                if states and traces is not None
                else None
            )
            return calculate_health_score(states, summary, now)
        except Exception:  # noqa: BLE001 - malformed score inputs must not affect existing counts
            _LOGGER.debug("Automation health score unavailable")
            return None
