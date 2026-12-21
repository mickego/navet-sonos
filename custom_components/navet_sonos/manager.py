"""Core logic for Navet Sonos: grouping, scenes, speech, timers and schedules."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import date, datetime, time, timedelta
import logging
from typing import Any
import uuid
from urllib.parse import urlparse

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import (
    area_registry as ar,
    config_validation as cv,
    device_registry as dr,
    entity_registry as er,
)
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_call_later, async_track_point_in_time
from homeassistant.helpers.script import Script
from homeassistant.util import dt as dt_util

from .const import (
    CONF_ANNOUNCE_VOLUME,
    CONF_DEFAULT_TTS,
    CONF_EXCLUDED,
    CONF_LANGUAGE,
    DEFAULT_ANNOUNCE_VOLUME,
    DOMAIN,
    EVENT_GROUP_ACTIVATED,
    EVENT_SCENE_ACTIVATED,
    EVENT_SCHEDULE_FIRED,
    SIGNAL_UPDATED,
    SONOS_DOMAIN,
    VERSION,
)
from .speech import async_render_speech
from .store import NavetSonosStore, normalize_scene

_LOGGER = logging.getLogger(__name__)

UNAVAILABLE = ("unavailable", "unknown", None)


def _unique(items: list[str]) -> list[str]:
    seen: list[str] = []
    for item in items:
        if item and item not in seen:
            seen.append(item)
    return seen


# Share links Sonos/HA resolve themselves - never rewrite these.
SHARE_HOSTS = (
    "spotify.com", "spotify.link", "apple.com", "deezer.com", "deezer.page.link",
    "tidal.com", "sonos.link", "sonos.com",
)


def radio_uri(url: str, ha_host: str | None = None) -> str | None:
    """Return a Sonos radio URI for a plain stream URL, or None if it should be left alone.

    Home Assistant's Sonos player plays a bare http(s) URL as a *track*, which fails for
    endless web-radio streams. Sonos needs the x-rincon-mp3radio:// (or hls-radio://) scheme.
    """
    try:
        parsed = urlparse(url.strip())
    except ValueError:
        return None
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return None
    host = (parsed.hostname or "").lower()
    if any(host == h or host.endswith("." + h) for h in SHARE_HOSTS):
        return None
    if ha_host and host == ha_host.lower():
        return None
    if parsed.path.lower().endswith((".pls", ".m3u", ".asx")):
        return None  # playlist files cannot be played directly
    rest = url.strip().split("//", 1)[1]
    scheme = "hls-radio" if parsed.path.lower().endswith(".m3u8") else "x-rincon-mp3radio"
    return f"{scheme}://{rest}"


PLAYLIST_TYPES = ("audio/x-scpls", "application/pls+xml", "audio/x-mpegurl", "audio/mpegurl", "video/x-ms-asf", "application/x-mpegurl-text")


def parse_playlist(text: str) -> str | None:
    """Return the first stream URL in a .pls / .m3u / .asx playlist."""
    import re

    for line in text.splitlines():
        line = line.strip()
        m = re.match(r"(?i)^file\d*\s*=\s*(https?://\S+)", line)  # pls
        if m:
            return m.group(1)
        if line.startswith(("http://", "https://")):  # m3u
            return line
    m = re.search(r"(?i)<ref[^>]+href\s*=\s*[\"'](https?://[^\"']+)", text)  # asx
    return m.group(1) if m else None


def is_stream_candidate(url: str, ha_host: str | None = None) -> bool:
    try:
        parsed = urlparse(url.strip())
    except ValueError:
        return False
    host = (parsed.hostname or "").lower()
    if parsed.scheme not in ("http", "https") or not host:
        return False
    if any(host == h or host.endswith("." + h) for h in SHARE_HOSTS):
        return False
    return not (ha_host and host == ha_host.lower())


class NavetSonosManager:
    """Owns all runtime behaviour of the integration."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, store: NavetSonosStore) -> None:
        self.hass = hass
        self.entry = entry
        self.store = store
        self.status: dict[str, Any] = {
            "active_scene": None,
            "active_group": None,
            "sleep_timers": {},
            "timers": [],
        }
        self.next_runs: dict[str, str] = {}
        self._sched_unsubs: dict[str, Callable[[], None]] = {}
        self._ramps: dict[str, asyncio.Task] = {}
        self._sleep_tasks: dict[str, asyncio.Task] = {}
        self._timers: dict[str, dict[str, Any]] = {}
        self._bg: set[asyncio.Task] = set()

    # ------------------------------------------------------------------ setup
    @property
    def options(self) -> dict[str, Any]:
        return {**self.entry.data, **self.entry.options}

    async def async_start(self) -> None:
        self.arm_all()

    async def async_stop(self) -> None:
        for unsub in self._sched_unsubs.values():
            unsub()
        self._sched_unsubs.clear()
        for task in [*self._ramps.values(), *self._sleep_tasks.values(), *self._bg]:
            task.cancel()
        for timer in self._timers.values():
            timer["unsub"]()
        self._timers.clear()
        await self.store.async_flush()

    @callback
    def notify(self) -> None:
        """Tell entities and websocket subscribers that something changed."""
        async_dispatcher_send(self.hass, SIGNAL_UPDATED)

    def _spawn(self, coro, name: str) -> asyncio.Task:
        task = self.hass.async_create_background_task(coro, f"{DOMAIN}_{name}")
        self._bg.add(task)
        task.add_done_callback(self._bg.discard)
        return task

    # ---------------------------------------------------------------- players
    def sonos_entity_ids(self, include_excluded: bool = False) -> list[str]:
        registry = er.async_get(self.hass)
        excluded = set(self.options.get(CONF_EXCLUDED) or [])
        result = []
        for entry in registry.entities.values():
            if entry.platform != SONOS_DOMAIN or entry.domain != "media_player" or entry.disabled:
                continue
            if not include_excluded and entry.entity_id in excluded:
                continue
            result.append(entry.entity_id)
        return sorted(result)

    def players(self) -> list[dict[str, Any]]:
        registry = er.async_get(self.hass)
        dev_reg = dr.async_get(self.hass)
        area_reg = ar.async_get(self.hass)
        players = []
        for entity_id in self.sonos_entity_ids():
            entry = registry.async_get(entity_id)
            state = self.hass.states.get(entity_id)
            area_id = entry.area_id if entry else None
            if not area_id and entry and entry.device_id:
                device = dev_reg.async_get(entry.device_id)
                area_id = device.area_id if device else None
            area = area_reg.async_get_area(area_id) if area_id else None
            name = (state.attributes.get("friendly_name") if state else None) or (
                entry.name or entry.original_name if entry else entity_id
            )
            players.append(
                {
                    "entity_id": entity_id,
                    "name": name,
                    "area": area.name if area else None,
                    "model": (dev_reg.async_get(entry.device_id).model if entry and entry.device_id and dev_reg.async_get(entry.device_id) else None),
                }
            )
        return players

    def _state(self, entity_id: str):
        return self.hass.states.get(entity_id)

    def available(self, entity_id: str) -> bool:
        state = self._state(entity_id)
        return state is not None and state.state not in UNAVAILABLE

    def group_of(self, entity_id: str) -> list[str]:
        """Entities in the same Sonos group (coordinator first)."""
        state = self._state(entity_id)
        members = state.attributes.get("group_members") if state else None
        if not members:
            return [entity_id]
        return [m for m in members if isinstance(m, str)] or [entity_id]

    def volume(self, entity_id: str) -> float | None:
        state = self._state(entity_id)
        value = state.attributes.get("volume_level") if state else None
        try:
            return float(value) if value is not None else None
        except (TypeError, ValueError):
            return None

    async def _call(self, domain: str, service: str, data: dict[str, Any], blocking: bool = True) -> None:
        await self.hass.services.async_call(domain, service, data, blocking=blocking)

    async def _gather(self, coros: list, what: str) -> None:
        results = await asyncio.gather(*coros, return_exceptions=True)
        for result in results:
            if isinstance(result, Exception):
                _LOGGER.warning("%s failed: %s", what, result)

    # --------------------------------------------------------------- grouping
    async def async_ungroup(self, entity_ids: list[str]) -> None:
        entity_ids = [e for e in _unique(entity_ids) if self.available(e)]
        if entity_ids:
            await self._call("media_player", "unjoin", {"entity_id": entity_ids})

    async def async_ungroup_all(self) -> None:
        ids = [e for e in self.sonos_entity_ids() if self.available(e) and len(self.group_of(e)) > 1]
        await self.async_ungroup(ids)

    async def async_set_group(self, coordinator: str, members: list[str], exclusive: bool = True) -> None:
        """Make `coordinator` lead a group with exactly (or at least) `members`."""
        if not self.available(coordinator):
            raise ServiceValidationError(f"{coordinator} is not available")
        wanted = [m for m in _unique(members) if m != coordinator and self.available(m)]
        current = self.group_of(coordinator)
        if len(current) > 1 and current[0] != coordinator:
            # Coordinator currently belongs to somebody else's group.
            await self.async_ungroup([coordinator])
            current = [coordinator]
        if exclusive:
            extra = [m for m in current if m != coordinator and m not in wanted]
            await self.async_ungroup(extra)
        missing = [m for m in wanted if m not in current]
        if missing:
            await self._call("media_player", "join", {"entity_id": coordinator, "group_members": missing})

    async def async_party_mode(self, coordinator: str | None = None) -> None:
        ids = [e for e in self.sonos_entity_ids() if self.available(e)]
        if not ids:
            raise ServiceValidationError("No Sonos players available")
        if not coordinator:
            playing = [e for e in ids if (self._state(e).state == "playing")]
            coordinator = self.group_of(playing[0])[0] if playing else ids[0]
        await self.async_set_group(coordinator, ids, exclusive=False)

    async def async_pause_all(self) -> None:
        ids = [e for e in self.sonos_entity_ids() if self.available(e) and self._state(e).state == "playing"]
        coordinators = _unique([self.group_of(e)[0] for e in ids])
        if coordinators:
            await self._call("media_player", "media_pause", {"entity_id": coordinators})

    # ----------------------------------------------------------------- volume
    async def async_set_volume(self, entity_id: str, level: float) -> None:
        await self._call("media_player", "volume_set", {"entity_id": entity_id, "volume_level": max(0.0, min(1.0, level))})

    async def async_group_volume(self, entity_ids: list[str], mode: str, value: float) -> None:
        """Group volume. mode: set | relative | proportional (value is 0-100 or a +/- delta)."""
        ids = [e for e in _unique(entity_ids) if self.available(e)]
        if not ids:
            return
        levels = {e: self.volume(e) or 0.0 for e in ids}
        new: dict[str, float] = {}
        if mode == "set":
            new = {e: value / 100 for e in ids}
        elif mode == "relative":
            new = {e: levels[e] + value / 100 for e in ids}
        else:  # proportional: value is the wanted group average
            avg = sum(levels.values()) / len(levels)
            target = value / 100
            if avg <= 0.001:
                new = {e: target for e in ids}
            else:
                factor = target / avg
                new = {e: levels[e] * factor for e in ids}
        await self._gather([self.async_set_volume(e, v) for e, v in new.items()], "group volume")

    def _cancel_ramp(self, entity_id: str) -> None:
        task = self._ramps.pop(entity_id, None)
        if task:
            task.cancel()

    def _start_ramp(self, entity_id: str, target: float, seconds: int) -> None:
        self._cancel_ramp(entity_id)

        async def _run() -> None:
            start = self.volume(entity_id) or 0.0
            steps = max(1, min(int(seconds), 120))
            for i in range(1, steps + 1):
                await asyncio.sleep(seconds / steps)
                await self.async_set_volume(entity_id, start + (target - start) * i / steps)

        task = self._spawn(_run(), "ramp")
        self._ramps[entity_id] = task

    # ------------------------------------------------------------ speech/TTS
    def _first_tts(self) -> str | None:
        engines = sorted(s.entity_id for s in self.hass.states.async_all("tts"))
        return engines[0] if engines else None

    async def async_announce(
        self,
        targets: list[str],
        *,
        speech: dict[str, Any] | None = None,
        message: str | None = None,
        volume: int | None = None,
        tts_entity: str | None = None,
        language: str | None = None,
        media_id: str | None = None,
    ) -> str:
        """Speak configurable information on one or more speakers."""
        targets = [t for t in _unique(targets) if self.available(t)]
        if not targets:
            raise ServiceValidationError("No available speakers to announce on")
        sp = dict(speech or {})
        if message:
            sp["message"] = f"{sp['message']} {message}" if sp.get("message") else message
        opts = self.options
        language = language or sp.get("language") or opts.get(CONF_LANGUAGE) or None
        text = await async_render_speech(self.hass, sp, language)
        if volume is None:
            volume = sp.get("volume")
        if volume is None:
            volume = opts.get(CONF_ANNOUNCE_VOLUME, DEFAULT_ANNOUNCE_VOLUME)
        if media_id:
            media = media_id
        else:
            if not text:
                _LOGGER.debug("Nothing to say, skipping announcement")
                return ""
            engine = tts_entity or sp.get("tts_entity") or opts.get(CONF_DEFAULT_TTS) or self._first_tts()
            if not engine:
                raise ServiceValidationError("No TTS engine found. Set one in the Navet Sonos options.")
            try:
                # Imported lazily: the tts package needs requirements that only exist once a TTS integration is set up.
                from homeassistant.components import tts

                media = tts.generate_media_source_id(
                    self.hass, text, engine=engine, language=language, cache=False
                )
            except (HomeAssistantError, KeyError, ImportError) as err:
                raise ServiceValidationError(f"TTS failed: {err!r}") from err
        data = {"media_content_id": media, "media_content_type": "music", "announce": True}
        if volume is not None:
            data["extra"] = {"volume": int(volume)}
        results = await asyncio.gather(
            *(self._call("media_player", "play_media", {**data, "entity_id": t}) for t in targets),
            return_exceptions=True,
        )
        errors = [r for r in results if isinstance(r, Exception)]
        for err in errors:
            _LOGGER.warning("Announcement failed: %s", err)
        if errors and len(errors) == len(results):
            raise HomeAssistantError(f"Announcement failed: {errors[0]}")
        return text

    # ------------------------------------------------------------ sleep timer
    async def async_sleep_timer(self, entity_ids: list[str], minutes: float, fade_seconds: int = 30) -> None:
        ids = [e for e in _unique(entity_ids) if self.available(e)]
        if not ids:
            raise ServiceValidationError("No available speakers")
        self.cancel_sleep_timer(ids)
        total = max(1.0, minutes * 60)
        fade = int(max(0, min(fade_seconds, total)))
        key = ids[0]
        ends = dt_util.utcnow() + timedelta(seconds=total)

        async def _run() -> None:
            self.status["sleep_timers"][key] = {"entities": ids, "ends_at": ends.isoformat()}
            self.notify()
            originals = {e: self.volume(e) for e in ids}
            try:
                await asyncio.sleep(max(0.0, total - fade))
                originals = {e: self.volume(e) for e in ids}
                if fade:
                    steps = max(1, min(fade, 60))
                    for i in range(1, steps + 1):
                        await asyncio.sleep(fade / steps)
                        for e in ids:
                            if originals.get(e) is not None:
                                await self.async_set_volume(e, originals[e] * (1 - i / steps))
                coordinators = _unique([self.group_of(e)[0] for e in ids])
                await self._call("media_player", "media_pause", {"entity_id": coordinators})
                await asyncio.sleep(1)
                for e in ids:
                    if originals.get(e) is not None:
                        await self.async_set_volume(e, originals[e])
            finally:
                self.status["sleep_timers"].pop(key, None)
                self._sleep_tasks.pop(key, None)
                self.notify()

        self._sleep_tasks[key] = self._spawn(_run(), "sleep")

    def cancel_sleep_timer(self, entity_ids: list[str] | None = None) -> None:
        for key, info in list(self.status["sleep_timers"].items()):
            if entity_ids is None or set(entity_ids) & set(info["entities"]):
                task = self._sleep_tasks.pop(key, None)
                if task:
                    task.cancel()
                self.status["sleep_timers"].pop(key, None)
        self.notify()

    # --------------------------------------------------------------- actions
    def build_sequence(self, actions: list[dict[str, Any]]) -> list[dict[str, Any]]:
        seq: list[dict[str, Any]] = []
        for act in actions or []:
            if not act.get("enabled", True):
                continue
            kind = act.get("type")
            if kind == "service" and act.get("service"):
                step: dict[str, Any] = {"action": act["service"]}
                if act.get("target"):
                    step["target"] = act["target"]
                if act.get("data"):
                    step["data"] = act["data"]
                seq.append(step)
            elif kind == "entity" and act.get("entity_id"):
                svc = {"on": "turn_on", "off": "turn_off", "toggle": "toggle"}[act.get("state", "on")]
                seq.append({"action": f"homeassistant.{svc}", "target": {"entity_id": act["entity_id"]}})
            elif kind == "automation" and act.get("entity_id"):
                seq.append(
                    {
                        "action": "automation.trigger",
                        "target": {"entity_id": act["entity_id"]},
                        "data": {"skip_condition": act.get("skip_condition", True)},
                    }
                )
            elif kind == "script" and act.get("entity_id"):
                seq.append({"action": "script.turn_on", "target": {"entity_id": act["entity_id"]}})
            elif kind == "scene" and act.get("entity_id"):
                seq.append({"action": "scene.turn_on", "target": {"entity_id": act["entity_id"]}})
            elif kind == "delay":
                seq.append({"delay": {"seconds": int(act.get("seconds") or 0)}})
            elif kind == "raw" and act.get("sequence"):
                seq.extend(act["sequence"])
        return seq

    def validate_actions(self, actions: list[dict[str, Any]]) -> str | None:
        try:
            cv.SCRIPT_SCHEMA(self.build_sequence(actions))
        except vol.Invalid as err:
            return str(err)
        return None

    async def _run_actions(self, actions: list[dict[str, Any]], name: str) -> None:
        seq = self.build_sequence(actions)
        if not seq:
            return
        try:
            script = Script(self.hass, cv.SCRIPT_SCHEMA(seq), name, DOMAIN)
            await script.async_run(context=Context())
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Actions for %s failed: %s", name, err)

    # ----------------------------------------------------------------- scenes
    def get_scene(self, ref: str) -> dict[str, Any]:
        scene = self.store.find_by_id_or_name("scenes", ref)
        if not scene:
            raise ServiceValidationError(f"Scene '{ref}' not found")
        return scene

    async def async_activate_scene(self, ref: str, *, origin: str = "manual", skip_speech: bool = False) -> None:
        scene = self.get_scene(ref)
        name = scene["name"]
        members = [m for m in scene["members"] if self.available(m)]
        missing = [m for m in scene["members"] if m not in members]
        if missing:
            _LOGGER.warning("Scene %s: skipping unavailable speakers %s", name, missing)
        coordinator = scene["coordinator"] if scene["coordinator"] in members else (members[0] if members else None)
        speech = scene["speech"]
        speak = speech.get("enabled") and not skip_speech
        targets = [t for t in speech.get("targets") or [] if self.available(t)] or members

        await self._run_actions(scene["actions_before"], f"{name} (före)")
        if speak and speech.get("when") == "before" and targets:
            try:
                await self.async_announce(targets, speech=speech)
            except HomeAssistantError as err:
                _LOGGER.warning("Scene %s speech failed: %s", name, err)

        if scene["ungroup"]:
            await self.async_ungroup([e for e in scene["ungroup"] if e not in members])

        if coordinator:
            await self.async_set_group(coordinator, members, scene["exclusive"])
            fade = scene["fade_in"]
            volumes = {e: v for e, v in scene["volumes"].items() if e in members}
            if fade and volumes:
                await self._gather([self.async_set_volume(e, 0.0) for e in volumes], "fade start")
            elif volumes:
                await self._gather([self.async_set_volume(e, v / 100) for e, v in volumes.items()], "volumes")
            await self._apply_source(scene, coordinator)
            if fade and volumes:
                for entity_id, level in volumes.items():
                    self._start_ramp(entity_id, level / 100, fade)

        if scene["stop_others"]:
            others = [
                e for e in self.sonos_entity_ids()
                if e not in members and self.available(e) and self._state(e).state == "playing"
            ]
            coords = _unique([self.group_of(e)[0] for e in others])
            if coords:
                await self._call("media_player", "media_pause", {"entity_id": coords})

        self.status["active_scene"] = {"id": scene["id"], "at": dt_util.utcnow().isoformat(), "origin": origin}
        self.status["active_group"] = None
        self.hass.bus.async_fire(
            EVENT_SCENE_ACTIVATED,
            {"scene_id": scene["id"], "name": name, "origin": origin, "members": members},
        )
        self.notify()

        if speak and speech.get("when") == "after" and targets:
            self._spawn(self._speak_later(targets, speech, name), "speech")
        if scene["actions_after"]:
            self._spawn(self._run_actions(scene["actions_after"], f"{name} (efter)"), "after")

    async def _speak_later(self, targets: list[str], speech: dict[str, Any], name: str) -> None:
        await asyncio.sleep(2)
        try:
            await self.async_announce(targets, speech=speech)
        except HomeAssistantError as err:
            _LOGGER.warning("Scene %s speech failed: %s", name, err)

    def _report_error(self, message: str) -> None:
        """Make a failure visible (log, status and a persistent notification)."""
        self.status["last_error"] = {"message": message, "at": dt_util.utcnow().isoformat()}
        try:
            from homeassistant.components import persistent_notification

            persistent_notification.async_create(
                self.hass, message, title="Navet Sonos", notification_id=f"{DOMAIN}_error"
            )
        except Exception:  # noqa: BLE001
            pass
        self.notify()

    def _ha_host(self) -> str | None:
        try:
            from homeassistant.helpers.network import get_url

            return urlparse(get_url(self.hass, allow_external=True)).hostname
        except Exception:  # noqa: BLE001
            return None

    async def async_play_media(
        self, entity_id: str, media_id: str, media_type: str = "music", enqueue: str | None = None
    ) -> None:
        """Play media on a Sonos player; plain stream URLs are played as web radio."""
        base: dict[str, Any] = {"entity_id": entity_id, "media_content_id": media_id, "media_content_type": media_type or "music"}
        if enqueue:
            base["enqueue"] = enqueue
        ha_host = self._ha_host()
        if (media_type or "music") in ("music", "") and not enqueue and is_stream_candidate(media_id, ha_host):
            resolved = await self._resolve_stream(media_id)
            radio = radio_uri(resolved, ha_host)
            errors: list[str] = []
            if radio:
                try:
                    await self._call("media_player", "play_media", {**base, "media_content_id": radio})
                    return
                except HomeAssistantError as err:
                    errors.append(f"{radio}: {err}")
                    _LOGGER.warning("Radio URI %s failed: %s", radio, err)
            try:
                await self._call("media_player", "play_media", {**base, "media_content_id": resolved})
            except HomeAssistantError as err:
                errors.append(f"{resolved}: {err}")
                raise HomeAssistantError("Could not play stream. " + " | ".join(errors)) from err
            return
        await self._call("media_player", "play_media", base)

    async def _resolve_stream(self, url: str) -> str:
        """Follow redirects and unpack playlist files (.pls/.m3u/.asx) to the real stream URL."""
        import aiohttp

        from homeassistant.helpers.aiohttp_client import async_get_clientsession

        try:
            session = async_get_clientsession(self.hass)
            headers = {"Icy-MetaData": "0", "User-Agent": "Mozilla/5.0 (NavetSonos)"}
            timeout = aiohttp.ClientTimeout(total=8, sock_connect=5)
            for _ in range(3):  # a playlist may point at another playlist
                async with session.get(url, headers=headers, timeout=timeout, allow_redirects=True) as resp:
                    final = str(resp.url)
                    ctype = (resp.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                    path = resp.url.path.lower()
                    if ctype in PLAYLIST_TYPES or path.endswith((".pls", ".m3u", ".asx")):
                        body = (await resp.content.read(65536)).decode("utf-8", errors="ignore")
                        inner = parse_playlist(body)
                        if inner:
                            url = inner
                            continue
                    return final
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Could not resolve stream %s: %r", url, err)
        return url

    async def _apply_source(self, scene: dict[str, Any], coordinator: str) -> None:
        src = scene["source"]
        kind = src["type"]
        try:
            if kind == "pause":
                await self._call("media_player", "media_pause", {"entity_id": coordinator})
            elif kind == "source" and src["source"]:
                await self._call("media_player", "select_source", {"entity_id": coordinator, "source": src["source"]})
            elif kind == "media" and src["media_content_id"]:
                await self.async_play_media(
                    coordinator, src["media_content_id"], src["media_content_type"] or "music", src["enqueue"] or None
                )
            if kind in ("source", "media"):
                if src["shuffle"] is not None:
                    await self._call("media_player", "shuffle_set", {"entity_id": coordinator, "shuffle": src["shuffle"]})
                if src["repeat"]:
                    await self._call("media_player", "repeat_set", {"entity_id": coordinator, "repeat": src["repeat"]})
        except HomeAssistantError as err:
            _LOGGER.warning("Scene %s: could not start source: %s", scene["name"], err)
            self._report_error(f"{scene['name']}: {err}")

    # ----------------------------------------------------------------- groups
    async def async_activate_group(self, ref: str) -> None:
        group = self.store.find_by_id_or_name("groups", ref)
        if not group:
            raise ServiceValidationError(f"Group '{ref}' not found")
        members = [m for m in group["members"] if self.available(m)]
        coordinator = group["coordinator"] if group["coordinator"] in members else (members[0] if members else None)
        if not coordinator:
            raise ServiceValidationError("No available speakers in the group")
        await self.async_set_group(coordinator, members, group["exclusive"])
        vols = {e: v for e, v in group["volumes"].items() if e in members}
        if vols:
            await self._gather([self.async_set_volume(e, v / 100) for e, v in vols.items()], "group volumes")
        self.status["active_group"] = {"id": group["id"], "at": dt_util.utcnow().isoformat()}
        self.hass.bus.async_fire(EVENT_GROUP_ACTIVATED, {"group_id": group["id"], "name": group["name"], "members": members})
        self.notify()

    # --------------------------------------------------------------- snapshot
    def build_snapshot(self, entity_ids: list[str] | None = None, name: str = "") -> dict[str, Any]:
        """Create a scene draft from the current state of the system."""
        ids = [e for e in _unique(entity_ids or []) if self.available(e)]
        if not ids:
            playing = [e for e in self.sonos_entity_ids() if self.available(e) and self._state(e).state == "playing"]
            for e in playing:
                ids.extend(self.group_of(e))
            ids = _unique(ids)
        coordinator = ""
        if ids:
            lead = self.group_of(ids[0])[0]
            coordinator = lead if lead in ids else ids[0]
        volumes = {e: round((self.volume(e) or 0) * 100) for e in ids}
        source: dict[str, Any] = {"type": "keep"}
        if coordinator:
            state = self._state(coordinator)
            attrs = state.attributes if state else {}
            current = attrs.get("source")
            if current and current in (attrs.get("source_list") or []):
                source = {"type": "source", "source": current, "title": current}
            else:
                source["title"] = attrs.get("media_title") or ""
        return normalize_scene(
            {
                "name": name or "Nytt scenario",
                "members": ids,
                "coordinator": coordinator,
                "volumes": volumes,
                "source": source,
            }
        )

    async def async_music_services(self) -> list[str]:
        """Names of the music services configured on the Sonos system (best effort)."""

        def _fetch() -> list[str]:
            try:
                from soco.music_services import MusicService  # noqa: PLC0415

                return sorted(MusicService.get_subscribed_services_names())
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Could not read music services: %s", err)
                return []

        return await self.hass.async_add_executor_job(_fetch)

    # -------------------------------------------------------------- schedules
    def next_run(self, sched: dict[str, Any], now: datetime | None = None) -> datetime | None:
        """Calculate the next fire time of a schedule."""
        from homeassistant.helpers.sun import get_astral_event_date  # noqa: PLC0415

        now = now or dt_util.now()
        trig = sched["trigger"]
        weekdays = trig.get("weekdays") or list(range(7))
        wanted_date: date | None = None
        if trig.get("date"):
            try:
                wanted_date = date.fromisoformat(trig["date"])
            except ValueError:
                return None
        try:
            hh, mm = (int(x) for x in (trig.get("time") or "07:00").split(":")[:2])
        except ValueError:
            hh, mm = 7, 0
        tz = dt_util.get_default_time_zone()
        days = 800 if (wanted_date and trig.get("yearly")) else (1 if wanted_date else 9)
        start = now.date() if not wanted_date or trig.get("yearly") else wanted_date
        for offset in range(days):
            day = start + timedelta(days=offset)
            if wanted_date:
                if trig.get("yearly"):
                    if (day.month, day.day) != (wanted_date.month, wanted_date.day):
                        continue
                elif day != wanted_date:
                    continue
            if not wanted_date and day.weekday() not in weekdays:
                continue
            if wanted_date and trig.get("weekdays") and day.weekday() not in weekdays:
                continue
            if trig["type"] == "sun":
                event = get_astral_event_date(self.hass, trig["sun_event"], day)
                if event is None:
                    continue
                at = dt_util.as_local(event) + timedelta(minutes=trig.get("offset", 0))
            else:
                at = datetime.combine(day, time(hh, mm), tzinfo=tz)
            if at > now:
                return at
        return None

    @callback
    def arm_all(self) -> None:
        for unsub in self._sched_unsubs.values():
            unsub()
        self._sched_unsubs.clear()
        self.next_runs.clear()
        for sched in self.store.data["schedules"]:
            self._arm(sched)
        self.notify()

    def _arm(self, sched: dict[str, Any]) -> None:
        unsub = self._sched_unsubs.pop(sched["id"], None)
        if unsub:
            unsub()
        self.next_runs.pop(sched["id"], None)
        if not sched["enabled"]:
            return
        at = self.next_run(sched)
        if at is None:
            return
        sched_id = sched["id"]

        async def _fire(_now: datetime) -> None:
            await self._fire_schedule(sched_id)

        self._sched_unsubs[sched_id] = async_track_point_in_time(self.hass, _fire, at)
        self.next_runs[sched_id] = at.isoformat()

    async def _fire_schedule(self, sched_id: str) -> None:
        sched = self.store._find("schedules", sched_id)  # noqa: SLF001
        if not sched or not sched["enabled"]:
            return
        cond = sched["condition"]
        passes = True
        if cond.get("entity_id"):
            state = self._state(cond["entity_id"])
            matches = state is not None and state.state == cond.get("state")
            passes = matches if cond.get("op") == "is" else not matches
        self.hass.bus.async_fire(EVENT_SCHEDULE_FIRED, {"schedule_id": sched_id, "name": sched["name"], "skipped": not passes})
        try:
            if passes:
                await self.run_schedule_action(sched)
            else:
                _LOGGER.debug("Schedule %s skipped, condition not met", sched["name"])
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Schedule %s failed: %s", sched["name"], err)
        trig = sched["trigger"]
        if sched["once"] or (trig.get("date") and not trig.get("yearly")):
            self.store.set_schedule_enabled(sched_id, False)
        self._arm(sched)
        self.notify()

    async def run_schedule_action(self, sched: dict[str, Any]) -> None:
        action = sched["action"]
        if action == "scene" and sched["scene_id"]:
            await self.async_activate_scene(sched["scene_id"], origin="schedule")
        elif action == "group" and sched["group_id"]:
            await self.async_activate_group(sched["group_id"])
        elif action == "pause_all":
            await self.async_pause_all()
        elif action == "announce":
            targets = sched["targets"] or [e for e in self.sonos_entity_ids() if self.available(e)]
            await self.async_announce(targets, speech=sched["speech"])

    # ----------------------------------------------------------- quick timers
    def start_timer(self, scene_ref: str, minutes: float) -> str:
        scene = self.get_scene(scene_ref)
        timer_id = uuid.uuid4().hex[:6]
        at = dt_util.utcnow() + timedelta(minutes=minutes)

        async def _fire(_now: datetime) -> None:
            self._timers.pop(timer_id, None)
            self._refresh_timers()
            try:
                await self.async_activate_scene(scene["id"], origin="timer")
            except HomeAssistantError as err:
                _LOGGER.warning("Timer scene failed: %s", err)

        unsub = async_call_later(self.hass, max(1.0, minutes * 60), _fire)
        self._timers[timer_id] = {"unsub": unsub, "id": timer_id, "scene_id": scene["id"], "name": scene["name"], "at": at.isoformat()}
        self._refresh_timers()
        return timer_id

    def cancel_timers(self, timer_id: str | None = None) -> None:
        for tid in list(self._timers):
            if timer_id in (None, tid):
                self._timers.pop(tid)["unsub"]()
        self._refresh_timers()

    def _refresh_timers(self) -> None:
        self.status["timers"] = [
            {k: v for k, v in t.items() if k != "unsub"} for t in self._timers.values()
        ]
        self.notify()

    # ---------------------------------------------------------------- payload
    def payload(self) -> dict[str, Any]:
        opts = self.options
        return {
            "version": VERSION,
            "scenes": self.store.data["scenes"],
            "groups": self.store.data["groups"],
            "schedules": self.store.data["schedules"],
            "players": self.players(),
            "status": self.status,
            "next_runs": self.next_runs,
            "settings": {
                "default_tts": opts.get(CONF_DEFAULT_TTS) or self._first_tts() or "",
                "announce_volume": opts.get(CONF_ANNOUNCE_VOLUME, DEFAULT_ANNOUNCE_VOLUME),
                "language": opts.get(CONF_LANGUAGE) or "",
                "tts_entities": sorted(s.entity_id for s in self.hass.states.async_all("tts")),
            },
        }
