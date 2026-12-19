"""Saved speaker groups as buttons."""

from __future__ import annotations

from typing import Any

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .entity import NavetSonosItemEntity, async_setup_dynamic


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    async_setup_dynamic(hass, entry, async_add_entities, "groups", NavetSonosGroupButton)


class NavetSonosGroupButton(NavetSonosItemEntity, ButtonEntity):
    """Press to build the saved speaker group."""

    _kind = "groups"
    _unique_prefix = "group"

    @property
    def name(self) -> str:
        return f"Sonos grupp {self.item.get('name', self._item_id)}"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        item = self.item
        return {
            "group_id": self._item_id,
            "members": item.get("members", []),
            "coordinator": item.get("coordinator", ""),
        }

    async def async_press(self) -> None:
        await self._manager.async_activate_group(self._item_id)
