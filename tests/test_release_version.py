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


if __name__ == "__main__":
    unittest.main()
