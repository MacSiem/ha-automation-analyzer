"""Periodic, count-only automation health summary."""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.components.trace.util import async_restore_traces
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import DOMAIN, EVENT_UPDATED
from .metrics import PUBLIC_COUNT_KEYS, summarize_automations

_LOGGER = logging.getLogger(__name__)
UPDATE_INTERVAL = timedelta(minutes=5)


class AutomationAnalyzerCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Summarize automation states for shared consumers every few minutes."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        super().__init__(
            hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=UPDATE_INTERVAL,
        )
        self._published: dict[str, Any] | None = None
        # When the counts were last computed; read by the last analysis sensor.
        self.last_analysis: datetime | None = None

    async def _async_setup(self) -> None:
        # Core saves its in-memory traces on shutdown. Restore existing traces
        # at setup even if no administrator opens the card in this session.
        try:
            await async_restore_traces(self.hass)
        except Exception:  # noqa: BLE001 - shared counts are independent of trace storage
            _LOGGER.debug("Automation traces could not be restored")

    async def _async_update_data(self) -> dict[str, Any]:
        now = dt_util.utcnow()
        states = self.hass.states.async_all("automation")
        # Withhold restricted metrics from shared HA state and events even when
        # their registry entries are enabled. The admin trace API is independent.
        summary = summarize_automations(states, None, now)
        counts = {key: summary[key] for key in PUBLIC_COUNT_KEYS}
        self.last_analysis = now
        # Before startup completes automations are still loading; only compare
        # counts observed while Home Assistant is running.
        if self.hass.is_running:
            if self._published is not None and counts != self._published:
                self.hass.bus.async_fire(EVENT_UPDATED, dict(counts))
            self._published = counts
        return counts
