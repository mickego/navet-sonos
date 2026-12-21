"""Constants for Navet Sonos."""

from __future__ import annotations

DOMAIN = "navet_sonos"
VERSION = "1.2.0"

STORAGE_KEY = "navet_sonos.data"
STORAGE_VERSION = 1

URL_BASE = "/navet_sonos_static"
JS_FILE = "navet-sonos.js"
PANEL_URL_PATH = "navet-sonos"
PANEL_ELEMENT = "navet-sonos-panel"

SIGNAL_UPDATED = f"{DOMAIN}_updated"
EVENT_SCENE_ACTIVATED = f"{DOMAIN}_scene_activated"
EVENT_GROUP_ACTIVATED = f"{DOMAIN}_group_activated"
EVENT_SCHEDULE_FIRED = f"{DOMAIN}_schedule_fired"

CONF_DEFAULT_TTS = "default_tts"
CONF_ANNOUNCE_VOLUME = "announce_volume"
CONF_LANGUAGE = "language"
CONF_PANEL = "panel"
CONF_PANEL_TITLE = "panel_title"
CONF_EXCLUDED = "excluded_players"

DEFAULT_ANNOUNCE_VOLUME = 45
DEFAULT_PANEL_TITLE = "Sonos"

SONOS_DOMAIN = "sonos"
