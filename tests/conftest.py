import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import importlib
import pytest

pytest_plugins = ["pytest_homeassistant_custom_component"]

import custom_components  # noqa: E402
if str(ROOT / "custom_components") not in list(custom_components.__path__):
    custom_components.__path__.append(str(ROOT / "custom_components"))

@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield
