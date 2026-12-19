"""Config and options flow."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    CONF_ANNOUNCE_VOLUME,
    CONF_DEFAULT_TTS,
    CONF_EXCLUDED,
    CONF_LANGUAGE,
    CONF_PANEL,
    CONF_PANEL_TITLE,
    DEFAULT_ANNOUNCE_VOLUME,
    DEFAULT_PANEL_TITLE,
    DOMAIN,
    SONOS_DOMAIN,
)


def _schema(opts: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Optional(CONF_DEFAULT_TTS, description={"suggested_value": opts.get(CONF_DEFAULT_TTS)}): selector.EntitySelector(
                selector.EntitySelectorConfig(domain="tts")
            ),
            vol.Optional(CONF_LANGUAGE, description={"suggested_value": opts.get(CONF_LANGUAGE)}): selector.TextSelector(),
            vol.Required(CONF_ANNOUNCE_VOLUME, default=opts.get(CONF_ANNOUNCE_VOLUME, DEFAULT_ANNOUNCE_VOLUME)): selector.NumberSelector(
                selector.NumberSelectorConfig(min=0, max=100, step=1, mode=selector.NumberSelectorMode.SLIDER)
            ),
            vol.Required(CONF_PANEL, default=opts.get(CONF_PANEL, True)): selector.BooleanSelector(),
            vol.Optional(CONF_PANEL_TITLE, default=opts.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE)): selector.TextSelector(),
            vol.Optional(CONF_EXCLUDED, description={"suggested_value": opts.get(CONF_EXCLUDED, [])}): selector.EntitySelector(
                selector.EntitySelectorConfig(domain="media_player", integration=SONOS_DOMAIN, multiple=True)
            ),
        }
    )


class NavetSonosConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up Navet Sonos."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if not self.hass.config_entries.async_entries(SONOS_DOMAIN):
            return self.async_abort(reason="no_sonos")
        if user_input is not None:
            return self.async_create_entry(title="Navet Sonos", data={}, options=user_input)
        return self.async_show_form(step_id="user", data_schema=_schema({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return NavetSonosOptionsFlow()


class NavetSonosOptionsFlow(OptionsFlow):
    """Change options."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        return self.async_show_form(step_id="init", data_schema=_schema({**self.config_entry.data, **self.config_entry.options}))
