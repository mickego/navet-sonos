"""Every Navet Sonos scenario is a regular Home Assistant scene entity."""

from __future__ import annotations

from typing import Any

from homeassistant.components.scene import Scene
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .entity import NavetSonosItemEntity, async_setup_dynamic


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    async_setup_dynamic(hass, entry, async_add_entities, "scenes", NavetSonosScene)


class NavetSonosScene(NavetSonosItemEntity, Scene):
    """Sonos scenario, activate with scene.turn_on from anywhere."""

    _kind = "scenes"
    _unique_prefix = "scene"

    @property
    def name(self) -> str:
        return f"Sonos {self.item.get('name', self._item_id)}"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        item = self.item
        src = item.get("source") or {}
        return {
            "scene_id": self._item_id,
            "members": item.get("members", []),
            "coordinator": item.get("coordinator", ""),
            "volumes": item.get("volumes", {}),
            "source_type": src.get("type"),
            "source_title": src.get("title") or src.get("source") or "",
            "speech_enabled": bool(item.get("speech", {}).get("enabled")),
        }

    async def async_activate(self, **kwargs: Any) -> None:
        await self._manager.async_activate_scene(self._item_id, origin="entity")
