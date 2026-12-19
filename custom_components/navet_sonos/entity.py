"""Shared entity helpers."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN, SIGNAL_UPDATED, VERSION
from .manager import NavetSonosManager


def device_info(entry: ConfigEntry) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, entry.entry_id)},
        name="Navet Sonos",
        manufacturer="Navet",
        model="Scenarios & groups",
        sw_version=VERSION,
    )


class NavetSonosItemEntity(Entity):
    """Entity bound to one stored item (scene, group preset or schedule)."""

    _attr_should_poll = False
    _kind = "scenes"
    _unique_prefix = "item"

    def __init__(self, manager: NavetSonosManager, entry: ConfigEntry, item_id: str) -> None:
        self._manager = manager
        self._entry = entry
        self._item_id = item_id
        self._attr_unique_id = f"{DOMAIN}_{self._unique_prefix}_{item_id}"
        self._attr_device_info = device_info(entry)

    @property
    def item(self) -> dict[str, Any]:
        for item in self._manager.store.data[self._kind]:
            if item["id"] == self._item_id:
                return item
        return {}

    @property
    def available(self) -> bool:
        return bool(self.item)

    @property
    def icon(self) -> str | None:
        return self.item.get("icon") or None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL_UPDATED, self._handle_update))

    @callback
    def _handle_update(self) -> None:
        if self.hass and self.entity_id:
            self.async_write_ha_state()


@callback
def async_setup_dynamic(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
    kind: str,
    factory: Callable[[NavetSonosManager, ConfigEntry, str], NavetSonosItemEntity],
) -> None:
    """Keep platform entities in sync with the stored items."""
    manager: NavetSonosManager = hass.data[DOMAIN][entry.entry_id]
    known: dict[str, NavetSonosItemEntity] = {}

    async def _remove(entity: NavetSonosItemEntity) -> None:
        entity_id = entity.entity_id
        try:
            await entity.async_remove(force_remove=True)
        finally:
            registry = er.async_get(hass)
            if entity_id and registry.async_get(entity_id):
                registry.async_remove(entity_id)

    @callback
    def _sync() -> None:
        items = {item["id"] for item in manager.store.data[kind]}
        new = []
        for item_id in items:
            if item_id not in known:
                known[item_id] = factory(manager, entry, item_id)
                new.append(known[item_id])
        if new:
            async_add_entities(new)
        for item_id in list(known):
            if item_id not in items:
                hass.async_create_task(_remove(known.pop(item_id)))

    _sync()
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_UPDATED, _sync))
