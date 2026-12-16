"""Every place that names the release version must name the same version.

const.VERSION drives the ?v= cache-bust of the integration card and panel URLs;
a stale value would let browsers keep serving the previous bundle.
"""
import json
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
INTEGRATION = ROOT / "custom_components" / "ha_automation_analyzer"


class ReleaseVersionTest(unittest.TestCase):
    def test_const_version_matches_manifest(self):
        manifest = json.loads((INTEGRATION / "manifest.json").read_text())["version"]
        const = re.search(r'^VERSION = "([^"]+)"$', (INTEGRATION / "const.py").read_text(), re.M)
        self.assertIsNotNone(const)
        self.assertEqual(const.group(1), manifest)

    def test_changelog_top_section_is_manifest_version(self):
        manifest = json.loads((INTEGRATION / "manifest.json").read_text())["version"]
        top = re.search(r"^## (\S+) ", (ROOT / "CHANGELOG.md").read_text(), re.M)
        self.assertEqual(top.group(1), manifest)

    def test_card_package_and_readme_name_the_manifest_version(self):
        manifest = json.loads((INTEGRATION / "manifest.json").read_text())["version"]
        for card in (ROOT / "ha-automation-analyzer.js", INTEGRATION / "www" / "ha-automation-analyzer.js"):
            banner = card.read_text().splitlines()[0]
            self.assertIn(f"ha-automation-analyzer v{manifest} ", banner, card)
        self.assertEqual(json.loads((ROOT / "package.json").read_text())["version"], manifest)
        lock = json.loads((ROOT / "package-lock.json").read_text())
        self.assertEqual((lock["version"], lock["packages"][""]["version"]), (manifest, manifest))
        readme = (ROOT / "README.md").read_text()
        self.assertIn(f"Current version: **{manifest}**", readme)
        self.assertIn(f"Aktualna wersja: **{manifest}**", readme)
        cache_bust = re.findall(r"ha-automation-analyzer\.js\?v=([0-9.]+)", readme)
        self.assertTrue(cache_bust)
        self.assertEqual(set(cache_bust), {manifest})


if __name__ == "__main__":
    unittest.main()
