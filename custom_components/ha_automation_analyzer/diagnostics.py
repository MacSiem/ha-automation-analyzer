"""Diagnostics for Automation Analyzer: version, options and counts only.

No automation names, entity IDs, trace content, user IDs, paths or addresses
leave Home Assistant through this file.
"""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant

from . import AutomationAnalyzerConfigEntry
from .const import CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL, VERSION
from .metrics import PUBLIC_COUNT_KEYS


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: AutomationAnalyzerConfigEntry,
) -> dict[str, Any]:
    runtime = getattr(entry, "runtime_data", None)
    coordinator = getattr(runtime, "coordinator", None)
    data = (coordinator.data if coordinator else None) or {}
    last = coordinator.last_analysis if coordinator else None
    return {
        "version": VERSION,
        "options": {"show_panel": bool(entry.options.get(CONF_SHOW_PANEL, DEFAULT_SHOW_PANEL))},
        "counts": {key: data.get(key) for key in PUBLIC_COUNT_KEYS} if coordinator else None,
        "last_analysis": last.isoformat() if last else None,
        "last_update_success": coordinator.last_update_success if coordinator else None,
        "panel_registered": bool(getattr(runtime, "panel_registered", False)),
        "card_registration": getattr(runtime, "card_registration", None),
    }
