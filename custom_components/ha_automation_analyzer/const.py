"""Automation Analyzer integration constants."""

DOMAIN = "ha_automation_analyzer"
NAME = "Automation Analyzer"
VERSION = "5.3.3"

CARD_FILENAME = "ha-automation-analyzer.js"
CARD_ELEMENT = "ha-automation-analyzer"
PANEL_ELEMENT = "ha-automation-analyzer-panel"
STATIC_URL_BASE = f"/{DOMAIN}"
CARD_URL = f"{STATIC_URL_BASE}/{CARD_FILENAME}"

PANEL_URL_PATH = "automation-analyzer"
PANEL_TITLE = "Automation Analyzer"
PANEL_ICON = "mdi:robot-outline"

SERVICE_REFRESH = "refresh"
EVENT_UPDATED = f"{DOMAIN}_updated"
HEALTH_SCORE_KEY = "health_score"

CONF_SHOW_PANEL = "show_panel"
DEFAULT_SHOW_PANEL = True

# Explicit sharing of each restricted metric as a normal Home Assistant entity.
RESTRICTED_OPTIONS = {key: f"expose_{key}" for key in (
    "health_score", "disabled_automations", "automations_with_errors",
)}
