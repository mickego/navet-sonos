"""Build spoken text from configurable parts (text, entities, templates, ...)."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.template import Template
from homeassistant.util import dt as dt_util

from .speech_lang import LANG, greeting as _greeting_extra

_LOGGER = logging.getLogger(__name__)

SV_DAYS = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"]
SV_MONTHS = [
    "januari", "februari", "mars", "april", "maj", "juni", "juli",
    "augusti", "september", "oktober", "november", "december",
]
EN_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
EN_MONTHS = [
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December",
]
SV_WEATHER = {
    "clear-night": "klart", "cloudy": "molnigt", "exceptional": "extremt väder",
    "fog": "dimma", "hail": "hagel", "lightning": "åska",
    "lightning-rainy": "åska och regn", "partlycloudy": "växlande molnighet",
    "pouring": "kraftigt regn", "rainy": "regn", "snowy": "snö",
    "snowy-rainy": "snöblandat regn", "sunny": "soligt", "windy": "blåsigt",
    "windy-variant": "blåsigt och molnigt",
}
UNITS_SV = {
    "°C": "grader", "°F": "grader Fahrenheit", "%": "procent", "km/h": "kilometer i timmen",
    "m/s": "meter per sekund", "kWh": "kilowattimmar", "W": "watt", "kW": "kilowatt",
    "hPa": "hektopascal", "mm": "millimeter", "lx": "lux", "V": "volt", "A": "ampere",
    "dBm": "d b m", "ppm": "ppm", "Mbit/s": "megabit per sekund",
}
UNITS_EN = {
    "°C": "degrees", "°F": "degrees Fahrenheit", "%": "percent", "km/h": "kilometers per hour",
    "m/s": "meters per second", "kWh": "kilowatt hours", "W": "watts", "kW": "kilowatts",
    "hPa": "hectopascals", "mm": "millimeters", "lx": "lux", "V": "volts", "A": "amps",
}
DECIMAL_COMMA = {"sv", "nb", "no", "nn", "da", "de", "fi", "fr", "es", "nl"}
BAD_STATES = {"unknown", "unavailable", "none", ""}


def _lang(hass: HomeAssistant, language: str | None) -> str:
    lang = (language or hass.config.language or "en")[:2].lower()
    return "nb" if lang in ("no", "nn") else lang


def _units(lang: str) -> dict[str, str]:
    if lang in LANG:
        return LANG[lang]["units"]
    return UNITS_SV if lang == "sv" else UNITS_EN


def _number(value: float, lang: str) -> str:
    if float(value).is_integer():
        return str(int(value))
    text = f"{value:.1f}"
    return text.replace(".", ",") if lang in DECIMAL_COMMA else text


def _greeting(hour: int, lang: str) -> str:
    if lang in LANG:
        return _greeting_extra(lang, hour)
    if lang == "sv":
        if hour < 5:
            return "God natt"
        if hour < 10:
            return "God morgon"
        if hour < 12:
            return "God förmiddag"
        if hour < 17:
            return "God eftermiddag"
        if hour < 22:
            return "God kväll"
        return "God natt"
    if hour < 5:
        return "Good night"
    if hour < 12:
        return "Good morning"
    if hour < 18:
        return "Good afternoon"
    return "Good evening"


async def _entity_text(hass: HomeAssistant, part: dict[str, Any], lang: str) -> str | None:
    entity_id = part.get("entity_id")
    state = hass.states.get(entity_id) if entity_id else None
    if state is None:
        return None
    attribute = part.get("attribute")
    if attribute:
        raw = state.attributes.get(attribute)
        unit = ""
        if raw is None:
            return None
    else:
        raw = state.state
        unit = state.attributes.get("unit_of_measurement") or ""
    if str(raw).lower() in BAD_STATES:
        return None
    units = _units(lang)
    try:
        number = float(raw)
        text = _number(number, lang)
        if unit:
            text += " " + units.get(unit, unit)
    except (TypeError, ValueError):
        text = str(raw)
        if not attribute:
            try:
                translated = Template(
                    "{{ state_translated(entity_id) }}", hass
                ).async_render({"entity_id": entity_id}, parse_result=False)
                if translated and translated.lower() not in BAD_STATES:
                    text = translated
            except Exception:  # noqa: BLE001
                pass
    if part.get("use_name"):
        name = state.attributes.get("friendly_name") or entity_id
        verb = LANG[lang]["is"] if lang in LANG else ("är" if lang == "sv" else "is")
        text = f"{name} {verb} {text}"
    return text


async def _weather_text(hass: HomeAssistant, part: dict[str, Any], lang: str) -> str | None:
    state = hass.states.get(part.get("entity_id") or "")
    if state is None or state.state.lower() in BAD_STATES:
        return None
    if lang == "sv":
        cond = SV_WEATHER.get(state.state, state.state)
    elif lang in LANG:
        cond = state.state.replace("-", " ")
        try:
            translated = Template("{{ state_translated(entity_id) }}", hass).async_render(
                {"entity_id": state.entity_id}, parse_result=False
            )
            if translated and translated.lower() not in BAD_STATES:
                cond = translated
        except Exception:  # noqa: BLE001
            pass
    else:
        cond = state.state.replace("-", " ")
    temp = state.attributes.get("temperature")
    unit = state.attributes.get("temperature_unit") or "°C"
    units = _units(lang)
    prefix = LANG[lang]["weather"] if lang in LANG else ("Vädret just nu är " if lang == "sv" else "The weather right now is ")
    text = prefix + cond
    if temp is not None:
        try:
            text += ", " + _number(float(temp), lang) + " " + units.get(unit, unit)
        except (TypeError, ValueError):
            pass
    return text


async def async_render_part(hass: HomeAssistant, part: dict[str, Any], lang: str) -> str | None:
    """Render one speech part. Returns None to skip it entirely."""
    ptype = part.get("type", "text")
    now = dt_util.now()
    body: str | None
    if ptype == "text":
        body = part.get("text") or ""
        if "{{" in body or "{%" in body:
            body = Template(body, hass).async_render(parse_result=False)
    elif ptype == "template":
        body = Template(part.get("template") or "", hass).async_render(parse_result=False)
    elif ptype == "entity":
        body = await _entity_text(hass, part, lang)
    elif ptype == "weather":
        body = await _weather_text(hass, part, lang)
    elif ptype == "greeting":
        body = _greeting(now.hour, lang)
    elif ptype == "time":
        if lang in LANG:
            body = LANG[lang]["time"].format(h=now.hour, m=now.minute)
        elif lang == "sv":
            body = f"Klockan är {now.hour:02d}:{now.minute:02d}"
        else:
            body = f"The time is {now.strftime('%-I:%M %p')}"
    elif ptype == "date":
        if lang in LANG:
            L = LANG[lang]
            body = L["date"].format(day=L["days"][now.weekday()], d=now.day, month=L["months"][now.month - 1])
        elif lang == "sv":
            body = f"Idag är det {SV_DAYS[now.weekday()]} den {now.day} {SV_MONTHS[now.month - 1]}"
        else:
            body = f"Today is {EN_DAYS[now.weekday()]}, {EN_MONTHS[now.month - 1]} {now.day}"
    else:
        body = None
    if body is None or not str(body).strip():
        return None
    pieces = [part.get("prefix", "").strip(), str(body).strip(), part.get("suffix", "").strip()]
    return " ".join(p for p in pieces if p)


async def async_render_speech(
    hass: HomeAssistant, speech: dict[str, Any], language: str | None = None
) -> str:
    """Render a full speech block to plain text."""
    lang = _lang(hass, language or speech.get("language"))
    chunks: list[str] = []
    message = speech.get("message")
    if message:
        try:
            chunks.append(Template(message, hass).async_render(parse_result=False).strip())
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Could not render speech message: %s", err)
            chunks.append(message)
    for part in speech.get("parts") or []:
        try:
            text = await async_render_part(hass, part, lang)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Could not render speech part %s: %s", part, err)
            continue
        if text:
            chunks.append(text)
    chunks = [c if c[-1] in ".!?,;:" else c + "." for c in chunks if c]
    text = " ".join(chunks)
    # Make sentences breathe a bit for the TTS engine.
    return text.replace("\n", ". ").strip()
