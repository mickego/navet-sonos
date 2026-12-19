"""Schedules as on/off switches."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .entity import NavetSonosItemEntity, async_setup_dynamic


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    async_setup_dynamic(hass, entry, async_add_entities, "schedules", NavetSonosScheduleSwitch)


class NavetSonosScheduleSwitch(NavetSonosItemEntity, SwitchEntity):
    """Enable/disable a Navet Sonos schedule."""

    _kind = "schedules"
    _unique_prefix = "schedule"

    @property
    def name(self) -> str:
        return f"Sonos schema {self.item.get('name', self._item_id)}"

    @property
    def icon(self) -> str:
        return "mdi:clock-check" if self.is_on else "mdi:clock-outline"

    @property
    def is_on(self) -> bool:
        return bool(self.item.get("enabled"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        item = self.item
        return {
            "schedule_id": self._item_id,
            "action": item.get("action"),
            "scene_id": item.get("scene_id"),
            "next_run": self._manager.next_runs.get(self._item_id),
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._manager.store.set_schedule_enabled(self._item_id, True)
        self._manager.arm_all()

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._manager.store.set_schedule_enabled(self._item_id, False)
        self._manager.arm_all()
