"""Web radio directory (Radio Browser, a free community database) for the station picker."""

from __future__ import annotations

import logging
import time
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

_LOGGER = logging.getLogger(__name__)

MIRRORS = (
    "https://de1.api.radio-browser.info",
    "https://nl1.api.radio-browser.info",
    "https://at1.api.radio-browser.info",
)
CACHE_SECONDS = 600
USER_AGENT = "NavetSonos/1.3 (Home Assistant)"
_cache: dict[tuple, tuple[float, list[dict[str, Any]]]] = {}


def _clean(raw: dict[str, Any]) -> dict[str, Any] | None:
    url = (raw.get("url_resolved") or raw.get("url") or "").strip()
    name = (raw.get("name") or "").strip()
    if not url or not name or not url.startswith(("http://", "https://")):
        return None
    tags = [t.strip() for t in (raw.get("tags") or "").split(",") if t.strip()][:3]
    return {
        "id": raw.get("stationuuid") or url,
        "name": name,
        "url": url,
        "favicon": raw.get("favicon") or "",
        "codec": (raw.get("codec") or "").upper(),
        "bitrate": int(raw.get("bitrate") or 0),
        "country": raw.get("countrycode") or raw.get("country") or "",
        "tags": tags,
    }


async def async_search(
    hass: HomeAssistant, query: str = "", country: str = "", tag: str = "", limit: int = 60
) -> list[dict[str, Any]]:
    """Search stations. Country is an ISO code ('' = worldwide)."""
    import aiohttp

    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    query, country, tag = query.strip(), country.strip().upper(), tag.strip().lower()
    key = (query.lower(), country, tag, limit)
    hit = _cache.get(key)
    if hit and time.monotonic() - hit[0] < CACHE_SECONDS:
        return hit[1]

    params: dict[str, str] = {
        "hidebroken": "true", "order": "clickcount", "reverse": "true", "limit": str(max(1, min(limit, 200))),
    }
    if query:
        params["name"] = query
    if tag:
        params["tag"] = tag
    if country:
        params["countrycode"] = country

    session = async_get_clientsession(hass)
    timeout = aiohttp.ClientTimeout(total=10, sock_connect=4)
    errors: list[str] = []
    for base in MIRRORS:
        try:
            async with session.get(
                f"{base}/json/stations/search", params=params, timeout=timeout, headers={"User-Agent": USER_AGENT}
            ) as resp:
                resp.raise_for_status()
                data = await resp.json(content_type=None)
        except Exception as err:  # noqa: BLE001
            errors.append(f"{base}: {err!r}")
            continue
        seen: set[tuple[str, str]] = set()
        out: list[dict[str, Any]] = []
        for raw in data if isinstance(data, list) else []:
            item = _clean(raw)
            if not item:
                continue
            dup = (item["name"].lower(), item["url"])
            if dup in seen:
                continue
            seen.add(dup)
            out.append(item)
        _cache[key] = (time.monotonic(), out)
        if len(_cache) > 200:
            _cache.pop(next(iter(_cache)))
        return out
    _LOGGER.warning("Radio Browser unavailable: %s", "; ".join(errors))
    raise HomeAssistantError("The web radio directory could not be reached. Check the internet connection of Home Assistant.")
