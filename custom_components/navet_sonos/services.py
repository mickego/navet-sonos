"""Service registration for Navet Sonos."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN
from .manager import NavetSonosManager

SERVICES = (
    "activate_scene", "activate_group", "group", "ungroup", "ungroup_all", "party_mode",
    "pause_all", "group_volume", "announce", "snapshot_scene", "sleep_timer",
    "cancel_sleep_timer", "start_timer", "cancel_timers", "run_schedule", "play_media",
)


def _manager(hass: HomeAssistant) -> NavetSonosManager:
    for value in hass.data.get(DOMAIN, {}).values():
        if isinstance(value, NavetSonosManager):
            return value
    raise ServiceValidationError("Navet Sonos is not loaded")


def async_register_services(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, "activate_scene"):
        return

    async def activate_scene(call: ServiceCall) -> None:
        await _manager(hass).async_activate_scene(call.data["scene"], origin="service", skip_speech=call.data["skip_speech"])

    async def activate_group(call: ServiceCall) -> None:
        await _manager(hass).async_activate_group(call.data["group"])

    async def group(call: ServiceCall) -> None:
        await _manager(hass).async_set_group(call.data["coordinator"], call.data["members"], call.data["exclusive"])

    async def ungroup(call: ServiceCall) -> None:
        await _manager(hass).async_ungroup(call.data["entity_id"])

    async def ungroup_all(call: ServiceCall) -> None:
        await _manager(hass).async_ungroup_all()

    async def party_mode(call: ServiceCall) -> None:
        await _manager(hass).async_party_mode(call.data.get("coordinator"))

    async def pause_all(call: ServiceCall) -> None:
        await _manager(hass).async_pause_all()

    async def group_volume(call: ServiceCall) -> None:
        await _manager(hass).async_group_volume(call.data["entity_id"], call.data["mode"], call.data["value"])

    async def announce(call: ServiceCall) -> dict[str, Any]:
        text = await _manager(hass).async_announce(
            call.data["entity_id"],
            speech={"parts": call.data.get("parts") or []},
            message=call.data.get("message"),
            volume=call.data.get("volume"),
            tts_entity=call.data.get("tts_entity"),
            language=call.data.get("language"),
            media_id=call.data.get("media_id"),
        )
        return {"spoken_text": text}

    async def play_media(call: ServiceCall) -> None:
        mgr = _manager(hass)
        for entity_id in call.data["entity_id"]:
            await mgr.async_play_media(
                entity_id, call.data["media_content_id"], call.data.get("media_content_type", "music"), call.data.get("enqueue")
            )

    async def snapshot_scene(call: ServiceCall) -> dict[str, Any]:
        manager = _manager(hass)
        draft = manager.build_snapshot(call.data.get("entity_id"), call.data["name"])
        saved = manager.store.save_scene(draft)
        manager.notify()
        return {"scene_id": saved["id"], "name": saved["name"]}

    async def sleep_timer(call: ServiceCall) -> None:
        await _manager(hass).async_sleep_timer(call.data["entity_id"], call.data["minutes"], call.data["fade_seconds"])

    async def cancel_sleep_timer(call: ServiceCall) -> None:
        _manager(hass).cancel_sleep_timer(call.data.get("entity_id"))

    async def start_timer(call: ServiceCall) -> None:
        _manager(hass).start_timer(call.data["scene"], call.data["minutes"])

    async def cancel_timers(call: ServiceCall) -> None:
        _manager(hass).cancel_timers()

    async def run_schedule(call: ServiceCall) -> None:
        manager = _manager(hass)
        sched = manager.store.find_by_id_or_name("schedules", call.data["schedule"])
        if not sched:
            raise ServiceValidationError("Schedule not found")
        await manager.run_schedule_action(sched)

    ents = vol.All(cv.ensure_list, [cv.entity_id])
    reg = hass.services.async_register
    reg(DOMAIN, "activate_scene", activate_scene, vol.Schema({vol.Required("scene"): cv.string, vol.Optional("skip_speech", default=False): cv.boolean}))
    reg(DOMAIN, "activate_group", activate_group, vol.Schema({vol.Required("group"): cv.string}))
    reg(DOMAIN, "group", group, vol.Schema({vol.Required("coordinator"): cv.entity_id, vol.Required("members"): ents, vol.Optional("exclusive", default=True): cv.boolean}))
    reg(DOMAIN, "ungroup", ungroup, vol.Schema({vol.Required("entity_id"): ents}))
    reg(DOMAIN, "ungroup_all", ungroup_all, vol.Schema({}))
    reg(DOMAIN, "party_mode", party_mode, vol.Schema({vol.Optional("coordinator"): cv.entity_id}))
    reg(DOMAIN, "pause_all", pause_all, vol.Schema({}))
    reg(
        DOMAIN, "group_volume", group_volume,
        vol.Schema({
            vol.Required("entity_id"): ents,
            vol.Optional("mode", default="proportional"): vol.In(["set", "relative", "proportional"]),
            vol.Required("value"): vol.Coerce(float),
        }),
    )
    reg(
        DOMAIN, "announce", announce,
        vol.Schema({
            vol.Required("entity_id"): ents,
            vol.Optional("message"): cv.string,
            vol.Optional("parts"): list,
            vol.Optional("volume"): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
            vol.Optional("tts_entity"): cv.entity_id,
            vol.Optional("language"): cv.string,
            vol.Optional("media_id"): cv.string,
        }),
        supports_response=SupportsResponse.OPTIONAL,
    )
    reg(
        DOMAIN, "play_media", play_media,
        vol.Schema({
            vol.Required("entity_id"): ents,
            vol.Required("media_content_id"): cv.string,
            vol.Optional("media_content_type", default="music"): cv.string,
            vol.Optional("enqueue"): vol.In(["add", "next", "play", "replace"]),
        }),
    )
    reg(
        DOMAIN, "snapshot_scene", snapshot_scene,
        vol.Schema({vol.Required("name"): cv.string, vol.Optional("entity_id"): ents}),
        supports_response=SupportsResponse.OPTIONAL,
    )
    reg(
        DOMAIN, "sleep_timer", sleep_timer,
        vol.Schema({
            vol.Required("entity_id"): ents,
            vol.Required("minutes"): vol.All(vol.Coerce(float), vol.Range(min=0.5, max=720)),
            vol.Optional("fade_seconds", default=30): vol.All(vol.Coerce(int), vol.Range(min=0, max=600)),
        }),
    )
    reg(DOMAIN, "cancel_sleep_timer", cancel_sleep_timer, vol.Schema({vol.Optional("entity_id"): ents}))
    reg(
        DOMAIN, "start_timer", start_timer,
        vol.Schema({vol.Required("scene"): cv.string, vol.Required("minutes"): vol.All(vol.Coerce(float), vol.Range(min=0.5, max=1440))}),
    )
    reg(DOMAIN, "cancel_timers", cancel_timers, vol.Schema({}))
    reg(DOMAIN, "run_schedule", run_schedule, vol.Schema({vol.Required("schedule"): cv.string}))


def async_unregister_services(hass: HomeAssistant) -> None:
    if any(isinstance(v, NavetSonosManager) for v in hass.data.get(DOMAIN, {}).values()):
        return
    for name in SERVICES:
        hass.services.async_remove(DOMAIN, name)
