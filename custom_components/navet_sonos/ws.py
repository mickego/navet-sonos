"""WebSocket API used by the Navet Sonos cards."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, SIGNAL_UPDATED
from .manager import NavetSonosManager
from .speech import async_render_speech
from .store import normalize_speech


def _manager(hass: HomeAssistant) -> NavetSonosManager | None:
    for value in hass.data.get(DOMAIN, {}).values():
        if isinstance(value, NavetSonosManager):
            return value
    return None


def _guard(func):
    """Reject commands while the integration is not loaded."""

    async def wrapper(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
        manager = _manager(hass)
        if manager is None:
            connection.send_error(msg["id"], "not_loaded", "Navet Sonos is not loaded")
            return
        await func(hass, connection, msg, manager)

    return wrapper


def async_register_websocket(hass: HomeAssistant) -> None:
    for cmd in (
        ws_subscribe, ws_save_scene, ws_delete_scene, ws_save_group, ws_delete_group,
        ws_save_schedule, ws_delete_schedule, ws_reorder, ws_snapshot, ws_services,
        ws_preview_speech, ws_radio_search,
    ):
        websocket_api.async_register_command(hass, cmd)


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    manager = _manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_loaded", "Navet Sonos is not loaded")
        return

    @callback
    def _send() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], manager.payload()))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATED, _send)
    connection.send_result(msg["id"])
    _send()


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/save_scene", vol.Required("scene"): dict})
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_save_scene(hass, connection, msg, manager) -> None:
    scene = manager.store.save_scene(msg["scene"])
    error = manager.validate_actions(scene["actions_before"] + scene["actions_after"])
    manager.notify()
    connection.send_result(msg["id"], {"id": scene["id"], "warning": error})


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/delete_scene", vol.Required("item_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_delete_scene(hass, connection, msg, manager) -> None:
    removed = manager.store.delete_scene(msg["item_id"])
    manager.arm_all()
    connection.send_result(msg["id"], {"removed": removed})


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/save_group", vol.Required("group"): dict})
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_save_group(hass, connection, msg, manager) -> None:
    group = manager.store.save_group(msg["group"])
    manager.notify()
    connection.send_result(msg["id"], {"id": group["id"]})


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/delete_group", vol.Required("item_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_delete_group(hass, connection, msg, manager) -> None:
    removed = manager.store.delete_group(msg["item_id"])
    manager.notify()
    connection.send_result(msg["id"], {"removed": removed})


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/save_schedule", vol.Required("schedule"): dict})
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_save_schedule(hass, connection, msg, manager) -> None:
    sched = manager.store.save_schedule(msg["schedule"])
    manager.arm_all()
    connection.send_result(msg["id"], {"id": sched["id"]})


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/delete_schedule", vol.Required("item_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_delete_schedule(hass, connection, msg, manager) -> None:
    removed = manager.store.delete_schedule(msg["item_id"])
    manager.arm_all()
    connection.send_result(msg["id"], {"removed": removed})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_sonos/reorder",
        vol.Required("kind"): vol.In(["scenes", "groups", "schedules"]),
        vol.Required("ids"): [str],
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_guard
async def ws_reorder(hass, connection, msg, manager) -> None:
    manager.store.reorder(msg["kind"], msg["ids"])
    manager.notify()
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): "navet_sonos/snapshot", vol.Optional("entity_ids"): [str], vol.Optional("name"): str}
)
@websocket_api.async_response
@_guard
async def ws_snapshot(hass, connection, msg, manager) -> None:
    connection.send_result(msg["id"], manager.build_snapshot(msg.get("entity_ids"), msg.get("name", "")))


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/music_services"})
@websocket_api.async_response
@_guard
async def ws_services(hass, connection, msg, manager) -> None:
    connection.send_result(msg["id"], {"services": await manager.async_music_services()})


@websocket_api.websocket_command({vol.Required("type"): "navet_sonos/preview_speech", vol.Required("speech"): dict})
@websocket_api.async_response
@_guard
async def ws_preview_speech(hass, connection, msg, manager) -> None:
    speech = normalize_speech(msg["speech"])
    text = await async_render_speech(hass, speech, speech.get("language") or None)
    connection.send_result(msg["id"], {"text": text})


@websocket_api.websocket_command({
    vol.Required("type"): "navet_sonos/radio_search",
    vol.Optional("query", default=""): str,
    vol.Optional("country", default="auto"): str,
    vol.Optional("tag", default=""): str,
})
@websocket_api.async_response
async def ws_radio_search(hass, connection, msg) -> None:
    from .radio import async_search

    country = msg["country"]
    if country == "auto":
        country = (hass.config.country or "").upper()
    try:
        stations = await async_search(hass, msg["query"], country, msg["tag"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "radio_unavailable", str(err))
        return
    connection.send_result(msg["id"], {"stations": stations, "country": country})
