"""Home Assistant runtime fixtures for Automation Analyzer."""

from homeassistant.helpers import storage
import pytest

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture(autouse=True)
def own_storage_folder(monkeypatch, tmp_path):
    """Files a test really writes stay in its own folder, not in the shared test configuration."""
    monkeypatch.setattr(storage, "STORAGE_DIR", str(tmp_path / ".storage"))


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(own_storage_folder, enable_custom_integrations):
    yield
