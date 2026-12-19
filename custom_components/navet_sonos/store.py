"""Persistent storage and normalisation of scenes, groups and schedules."""

from __future__ import annotations

import uuid
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store
from homeassistant.util import slugify

from .const import STORAGE_KEY, STORAGE_VERSION

SOURCE_TYPES = ("keep", "pause", "source", "media")
ACTION_TYPES = ("service", "entity", "automation", "script", "scene", "delay", "raw")
SPEECH_PART_TYPES = (
    "text",
    "entity",
    "template",
    "time",
    "date",
    "greeting",
    "weather",
)
SCHEDULE_ACTIONS = ("scene", "group", "pause_all", "announce")


def _str(value: Any, default: str = "") -> str:
    if value is None:
        return default
    return str(value).strip()


def _bool(value: Any, default: bool = False) -> bool:
    if value is None:
        return default
    return bool(value)


def _int(value: Any, default: int | None = None, lo: int = 0, hi: int = 100) -> int | None:
    try:
        return max(lo, min(hi, int(round(float(value)))))
    except (TypeError, ValueError):
        return default


def _list_str(value: Any) -> list[str]:
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, (list, tuple)):
        return []
    out: list[str] = []
    for item in value:
        item = _str(item)
        if item and item not in out:
            out.append(item)
    return out


def normalize_speech(raw: Any) -> dict[str, Any]:
    """Normalise a speech block."""
    raw = raw if isinstance(raw, dict) else {}
    parts: list[dict[str, Any]] = []
    for part in raw.get("parts") or []:
        if not isinstance(part, dict):
            continue
        ptype = _str(part.get("type"), "text")
        if ptype not in SPEECH_PART_TYPES:
            continue
        parts.append(
            {
                "type": ptype,
                "text": _str(part.get("text")),
                "entity_id": _str(part.get("entity_id")),
                "attribute": _str(part.get("attribute")),
                "template": _str(part.get("template")),
                "prefix": _str(part.get("prefix")),
                "suffix": _str(part.get("suffix")),
                "use_name": _bool(part.get("use_name")),
            }
        )
    when = _str(raw.get("when"), "after")
    return {
        "enabled": _bool(raw.get("enabled")),
        "when": when if when in ("before", "after") else "after",
        "message": _str(raw.get("message")),
        "parts": parts,
        "volume": _int(raw.get("volume")),
        "tts_entity": _str(raw.get("tts_entity")),
        "language": _str(raw.get("language")),
        "targets": _list_str(raw.get("targets")),
    }


def normalize_actions(raw: Any) -> list[dict[str, Any]]:
    """Normalise a list of simple actions."""
    out: list[dict[str, Any]] = []
    for item in raw or []:
        if not isinstance(item, dict):
            continue
        atype = _str(item.get("type"), "service")
        if atype not in ACTION_TYPES:
            continue
        action: dict[str, Any] = {"type": atype}
        if atype == "service":
            action["service"] = _str(item.get("service"))
            target = item.get("target") if isinstance(item.get("target"), dict) else {}
            action["target"] = {
                key: _list_str(target.get(key))
                for key in ("entity_id", "device_id", "area_id")
                if _list_str(target.get(key))
            }
            data = item.get("data")
            action["data"] = data if isinstance(data, dict) else {}
        elif atype == "entity":
            action["entity_id"] = _list_str(item.get("entity_id"))
            state = _str(item.get("state"), "on")
            action["state"] = state if state in ("on", "off", "toggle") else "on"
        elif atype in ("automation", "script", "scene"):
            action["entity_id"] = _list_str(item.get("entity_id"))
            if atype == "automation":
                action["skip_condition"] = _bool(item.get("skip_condition"), True)
        elif atype == "delay":
            action["seconds"] = _int(item.get("seconds"), 1, 0, 3600)
        elif atype == "raw":
            seq = item.get("sequence")
            action["sequence"] = seq if isinstance(seq, list) else []
        action["enabled"] = _bool(item.get("enabled"), True)
        out.append(action)
    return out


def normalize_source(raw: Any) -> dict[str, Any]:
    """Normalise the music source description."""
    raw = raw if isinstance(raw, dict) else {}
    stype = _str(raw.get("type"), "keep")
    if stype not in SOURCE_TYPES:
        stype = "keep"
    repeat = _str(raw.get("repeat"))
    shuffle = raw.get("shuffle")
    return {
        "type": stype,
        "source": _str(raw.get("source")),
        "media_content_id": _str(raw.get("media_content_id")),
        "media_content_type": _str(raw.get("media_content_type"), "music"),
        "title": _str(raw.get("title")),
        "thumbnail": _str(raw.get("thumbnail")),
        "enqueue": _str(raw.get("enqueue")),
        "shuffle": None if shuffle is None else bool(shuffle),
        "repeat": repeat if repeat in ("off", "all", "one") else None,
    }


def normalize_scene(raw: dict[str, Any], existing: dict[str, Any] | None = None) -> dict[str, Any]:
    """Return a clean scene dict."""
    existing = existing or {}
    members = _list_str(raw.get("members"))
    volumes_raw = raw.get("volumes") if isinstance(raw.get("volumes"), dict) else {}
    volumes: dict[str, int] = {}
    for entity_id, value in volumes_raw.items():
        vol = _int(value)
        if vol is not None:
            volumes[_str(entity_id)] = vol
    return {
        "id": existing.get("id") or _str(raw.get("id")),
        "name": _str(raw.get("name"), "Scenario"),
        "icon": _str(raw.get("icon"), "mdi:speaker-wireless"),
        "color": _str(raw.get("color")),
        "image": _str(raw.get("image")),
        "description": _str(raw.get("description")),
        "members": members,
        "coordinator": _str(raw.get("coordinator")) or (members[0] if members else ""),
        "exclusive": _bool(raw.get("exclusive"), True),
        "ungroup": _list_str(raw.get("ungroup")),
        "stop_others": _bool(raw.get("stop_others")),
        "volumes": volumes,
        "fade_in": _int(raw.get("fade_in"), 0, 0, 600),
        "source": normalize_source(raw.get("source")),
        "speech": normalize_speech(raw.get("speech")),
        "actions_before": normalize_actions(raw.get("actions_before")),
        "actions_after": normalize_actions(raw.get("actions_after")),
        "show_on_card": _bool(raw.get("show_on_card"), True),
    }


def normalize_group(raw: dict[str, Any], existing: dict[str, Any] | None = None) -> dict[str, Any]:
    """Return a clean group preset."""
    existing = existing or {}
    members = _list_str(raw.get("members"))
    volumes_raw = raw.get("volumes") if isinstance(raw.get("volumes"), dict) else {}
    volumes = {
        _str(k): v for k, v in ((k, _int(val)) for k, val in volumes_raw.items()) if v is not None
    }
    return {
        "id": existing.get("id") or _str(raw.get("id")),
        "name": _str(raw.get("name"), "Grupp"),
        "icon": _str(raw.get("icon"), "mdi:speaker-multiple"),
        "color": _str(raw.get("color")),
        "members": members,
        "coordinator": _str(raw.get("coordinator")) or (members[0] if members else ""),
        "exclusive": _bool(raw.get("exclusive"), True),
        "volumes": volumes,
    }


def normalize_schedule(raw: dict[str, Any], existing: dict[str, Any] | None = None) -> dict[str, Any]:
    """Return a clean schedule."""
    existing = existing or {}
    action = _str(raw.get("action"), "scene")
    if action not in SCHEDULE_ACTIONS:
        action = "scene"
    trig = raw.get("trigger") if isinstance(raw.get("trigger"), dict) else {}
    ttype = _str(trig.get("type"), "time")
    if ttype not in ("time", "sun"):
        ttype = "time"
    weekdays = sorted({d for d in (_int(x, None, 0, 6) for x in trig.get("weekdays") or []) if d is not None})
    cond = raw.get("condition") if isinstance(raw.get("condition"), dict) else {}
    sun_event = _str(trig.get("sun_event"), "sunset")
    return {
        "id": existing.get("id") or _str(raw.get("id")),
        "name": _str(raw.get("name"), "Schema"),
        "enabled": _bool(raw.get("enabled"), True),
        "action": action,
        "scene_id": _str(raw.get("scene_id")),
        "group_id": _str(raw.get("group_id")),
        "speech": normalize_speech(raw.get("speech")),
        "targets": _list_str(raw.get("targets")),
        "trigger": {
            "type": ttype,
            "time": _str(trig.get("time"), "07:00")[:5],
            "weekdays": weekdays,
            "date": _str(trig.get("date")),
            "yearly": _bool(trig.get("yearly")),
            "sun_event": sun_event if sun_event in ("sunrise", "sunset") else "sunset",
            "offset": _int(trig.get("offset"), 0, -720, 720),
        },
        "once": _bool(raw.get("once")),
        "condition": {
            "entity_id": _str(cond.get("entity_id")),
            "op": "is_not" if _str(cond.get("op")) == "is_not" else "is",
            "state": _str(cond.get("state")),
        },
    }


class NavetSonosStore:
    """Wrapper around the HA Store."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.data: dict[str, list[dict[str, Any]]] = {
            "scenes": [],
            "groups": [],
            "schedules": [],
        }

    async def async_load(self) -> None:
        loaded = await self._store.async_load()
        if isinstance(loaded, dict):
            for key in self.data:
                if isinstance(loaded.get(key), list):
                    self.data[key] = loaded[key]

    @callback
    def _schedule_save(self) -> None:
        self._store.async_delay_save(lambda: self.data, 0.5)

    async def async_flush(self) -> None:
        await self._store.async_save(self.data)

    # -- generic helpers ---------------------------------------------------
    def _find(self, kind: str, item_id: str) -> dict[str, Any] | None:
        for item in self.data[kind]:
            if item["id"] == item_id:
                return item
        return None

    def find_by_id_or_name(self, kind: str, ref: str) -> dict[str, Any] | None:
        ref = _str(ref)
        if not ref:
            return None
        item = self._find(kind, ref)
        if item:
            return item
        lowered = ref.lower()
        for item in self.data[kind]:
            if item["name"].lower() == lowered or slugify(item["name"]) == slugify(ref):
                return item
        return None

    def _new_id(self, kind: str, name: str) -> str:
        base = slugify(name) or kind[:-1]
        candidate = base
        while self._find(kind, candidate):
            candidate = f"{base}_{uuid.uuid4().hex[:4]}"
        return candidate

    def _save(self, kind: str, raw: dict[str, Any], normalizer) -> dict[str, Any]:
        item_id = _str(raw.get("id"))
        existing = self._find(kind, item_id) if item_id else None
        if existing is None:
            clean = normalizer(raw)
            clean["id"] = self._new_id(kind, clean["name"])
            self.data[kind].append(clean)
        else:
            clean = normalizer(raw, existing)
            index = self.data[kind].index(existing)
            self.data[kind][index] = clean
        self._schedule_save()
        return clean

    def _delete(self, kind: str, item_id: str) -> bool:
        item = self._find(kind, item_id)
        if not item:
            return False
        self.data[kind].remove(item)
        self._schedule_save()
        return True

    # -- scenes / groups / schedules -------------------------------------
    def save_scene(self, raw: dict[str, Any]) -> dict[str, Any]:
        return self._save("scenes", raw, normalize_scene)

    def save_group(self, raw: dict[str, Any]) -> dict[str, Any]:
        return self._save("groups", raw, normalize_group)

    def save_schedule(self, raw: dict[str, Any]) -> dict[str, Any]:
        return self._save("schedules", raw, normalize_schedule)

    def delete_scene(self, item_id: str) -> bool:
        removed = self._delete("scenes", item_id)
        if removed:
            for sched in self.data["schedules"]:
                if sched.get("scene_id") == item_id:
                    sched["enabled"] = False
        return removed

    def delete_group(self, item_id: str) -> bool:
        return self._delete("groups", item_id)

    def delete_schedule(self, item_id: str) -> bool:
        return self._delete("schedules", item_id)

    def set_schedule_enabled(self, item_id: str, enabled: bool) -> None:
        item = self._find("schedules", item_id)
        if item:
            item["enabled"] = enabled
            self._schedule_save()

    def reorder(self, kind: str, ids: list[str]) -> None:
        if kind not in self.data:
            return
        lookup = {item["id"]: item for item in self.data[kind]}
        ordered = [lookup[i] for i in ids if i in lookup]
        ordered += [item for item in self.data[kind] if item["id"] not in ids]
        self.data[kind] = ordered
        self._schedule_save()
