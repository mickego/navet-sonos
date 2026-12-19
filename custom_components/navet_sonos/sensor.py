"""Status sensors."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import DOMAIN, SIGNAL_UPDATED
from .entity import device_info
from .manager import NavetSonosManager


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    manager: NavetSonosManager = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([NextScheduleSensor(manager, entry), ActiveSceneSensor(manager, entry)])


class _Base(SensorEntity):
    _attr_should_poll = False

    def __init__(self, manager: NavetSonosManager, entry: ConfigEntry, key: str, name: str) -> None:
        self._manager = manager
        self._attr_unique_id = f"{DOMAIN}_{key}"
        self._attr_name = name
        self._attr_device_info = device_info(entry)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL_UPDATED, self._update))

    @callback
    def _update(self) -> None:
        self.async_write_ha_state()


class NextScheduleSensor(_Base):
    """Timestamp of the next scheduled Sonos action."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_icon = "mdi:clock-start"

    def __init__(self, manager: NavetSonosManager, entry: ConfigEntry) -> None:
        super().__init__(manager, entry, "next_schedule", "Sonos nästa schema")

    @property
    def native_value(self) -> datetime | None:
        runs = [dt_util.parse_datetime(v) for v in self._manager.next_runs.values()]
        runs = [r for r in runs if r]
        return min(runs) if runs else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        names = {s["id"]: s["name"] for s in self._manager.store.data["schedules"]}
        return {
            "schedules": [
                {"id": sid, "name": names.get(sid, sid), "next_run": at}
                for sid, at in sorted(self._manager.next_runs.items(), key=lambda kv: kv[1])
            ]
        }


class ActiveSceneSensor(_Base):
    """Name of the last activated scenario."""

    _attr_icon = "mdi:play-box-multiple"

    def __init__(self, manager: NavetSonosManager, entry: ConfigEntry) -> None:
        super().__init__(manager, entry, "active_scene", "Sonos senaste scenario")

    @property
    def native_value(self) -> str | None:
        info = self._manager.status.get("active_scene")
        if not info:
            return None
        for scene in self._manager.store.data["scenes"]:
            if scene["id"] == info["id"]:
                return scene["name"]
        return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        info = self._manager.status.get("active_scene") or {}
        return {
            "scene_id": info.get("id"),
            "activated_at": info.get("at"),
            "origin": info.get("origin"),
            "sleep_timers": self._manager.status.get("sleep_timers", {}),
            "timers": self._manager.status.get("timers", []),
        }
