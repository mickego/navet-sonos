"""Navet Sonos - scenarios, groups, announcements and schedules for Sonos."""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_PANEL,
    CONF_PANEL_TITLE,
    DEFAULT_PANEL_TITLE,
    DOMAIN,
    JS_FILE,
    PANEL_ELEMENT,
    PANEL_URL_PATH,
    SONOS_DOMAIN,
    URL_BASE,
    VERSION,
)
from .manager import NavetSonosManager
from .services import async_register_services, async_unregister_services
from .store import NavetSonosStore
from .ws import async_register_websocket

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [Platform.SCENE, Platform.BUTTON, Platform.SWITCH, Platform.SENSOR]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    hass.data.setdefault(DOMAIN, {})
    async_register_websocket(hass)
    return True


async def _async_register_frontend(hass: HomeAssistant) -> str:
    """Serve the JS bundle and load it on every dashboard."""
    path = Path(__file__).parent / "frontend" / JS_FILE
    url = f"{URL_BASE}/{JS_FILE}"
    stamp = int(await hass.async_add_executor_job(lambda: path.stat().st_mtime))
    full = f"{url}?v={VERSION}.{stamp}"
    if not hass.data[DOMAIN].get("frontend"):
        await hass.http.async_register_static_paths([StaticPathConfig(url, str(path), cache_headers=False)])
        frontend.add_extra_js_url(hass, full)
        hass.data[DOMAIN]["frontend"] = True
    return full


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    if not hass.config_entries.async_entries(SONOS_DOMAIN):
        raise ConfigEntryNotReady("The Sonos integration is not set up yet")

    store = NavetSonosStore(hass)
    await store.async_load()
    manager = NavetSonosManager(hass, entry, store)
    hass.data[DOMAIN][entry.entry_id] = manager

    module_url = await _async_register_frontend(hass)
    async_register_services(hass)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await manager.async_start()

    opts = {**entry.data, **entry.options}
    frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
    if opts.get(CONF_PANEL, True):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL_PATH,
            webcomponent_name=PANEL_ELEMENT,
            sidebar_title=opts.get(CONF_PANEL_TITLE) or DEFAULT_PANEL_TITLE,
            sidebar_icon="mdi:speaker-multiple",
            module_url=module_url,
            embed_iframe=False,
            require_admin=False,
            config={},
        )

    entry.async_on_unload(entry.add_update_listener(_async_reload))
    return True


async def _async_reload(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        manager: NavetSonosManager = hass.data[DOMAIN].pop(entry.entry_id)
        await manager.async_stop()
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
        async_unregister_services(hass)
    return unloaded
