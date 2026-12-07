"""5.3.2: the repair changes nothing until the administrator submits it."""
import importlib.util
import json
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
INTEGRATION = ROOT / "custom_components" / "ha_automation_analyzer"


class Flow:
    def async_show_form(self, **kwargs):
        return {"type": "form", **kwargs}

    def async_create_entry(self, **kwargs):
        return {"type": "create_entry", **kwargs}


class RepairTest(unittest.IsolatedAsyncioTestCase):
    async def test_repair_requires_confirm_and_checks_each_retry(self):
        modules = {name: types.ModuleType(name) for name in (
            "homeassistant", "homeassistant.components", "homeassistant.components.repairs",
            "voluptuous", "repair_test", "repair_test.frontend",
        )}
        modules["repair_test"].__path__ = []
        modules["homeassistant.components.repairs"].RepairsFlow = Flow
        modules["voluptuous"].Schema = lambda schema: schema
        results = iter(["migration_required", "manual_required", "switched"])
        calls = []

        async def switch(hass):
            calls.append(hass)
            return next(results)

        modules["repair_test.frontend"].async_switch_legacy_resource = switch
        modules["repair_test.frontend"].legacy_resource_urls = lambda hass: ["/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js"]
        spec = importlib.util.spec_from_file_location("repair_test.repairs", INTEGRATION / "repairs.py")
        repair = importlib.util.module_from_spec(spec)
        with patch.dict(sys.modules, modules):
            spec.loader.exec_module(repair)
            flow = await repair.async_create_fix_flow(None, "legacy_card_resource", None)
            flow.hass = object()
            form = await flow.async_step_init()
            self.assertEqual(form["type"], "form")
            self.assertEqual(form["step_id"], "confirm")
            self.assertEqual(form["description_placeholders"], {"resources": "/hacsfiles/ha-automation-analyzer/ha-automation-analyzer.js"})
            self.assertEqual(calls, [], "opening the repair changes nothing")
            self.assertEqual((await flow.async_step_confirm({}))["errors"]["base"], "legacy_resource_remains")
            self.assertEqual((await flow.async_step_confirm({}))["errors"]["base"], "resources_unavailable")
            self.assertEqual((await flow.async_step_confirm({}))["type"], "create_entry")
            self.assertEqual(len(calls), 3)

    def test_localized_repair_has_all_flow_messages(self):
        titles = {"en": "Switch the Automation Analyzer resource", "pl": "Przełącz zasób Automation Analyzer"}
        for language, title in titles.items():
            data = json.loads((INTEGRATION / "translations" / f"{language}.json").read_text(encoding="utf-8"))
            issue = data["issues"]["legacy_card_resource"]
            self.assertEqual(issue["title"], title)
            step = issue["fix_flow"]["step"]["confirm"]
            self.assertEqual(step["title"], title)
            self.assertIn("{resources}", step["description"])
            self.assertIn("HACS", step["description"])
            self.assertEqual(set(issue["fix_flow"]["error"]), {"legacy_resource_remains", "resources_unavailable"})


if __name__ == "__main__":
    unittest.main()
