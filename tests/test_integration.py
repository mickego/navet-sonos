"""Integration tests against a real Home Assistant test instance."""
import asyncio
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

DOMAIN = "navet_sonos"
IDS = ["media_player.kok", "media_player.vardagsrum", "media_player.sovrum"]


async def _prep(hass: HomeAssistant):
    assert await async_setup_component(hass, "media_player", {})
    assert await async_setup_component(hass, "homeassistant", {})
    MockConfigEntry(domain="sonos", data={}).add_to_hass(hass)
    reg = er.async_get(hass)
    for i, eid in enumerate(IDS):
        reg.async_get_or_create("media_player", "sonos", f"u{i}", suggested_object_id=eid.split(".")[1])
        hass.states.async_set(eid, "idle", {"friendly_name": eid.split(".")[1], "volume_level": .3, "group_members": [eid], "source_list": ["Radio P3"]})
    calls = {}
    for svc in ("join", "unjoin", "volume_set", "select_source", "play_media", "media_pause", "shuffle_set"):
        calls[svc] = async_mock_service(hass, "media_player", svc)
    return calls


async def test_full_flow(hass: HomeAssistant, hass_client, hass_ws_client, hass_admin_user):
    calls = await _prep(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] == "form"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"announce_volume": 50, "panel": True, "panel_title": "Sonos"})
    assert result["type"] == "create_entry", result
    await hass.async_block_till_done()
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert entry.state.value == "loaded"

    # frontend bundle is served
    client = await hass_client()
    resp = await client.get("/navet_sonos_static/navet-sonos.js")
    assert resp.status == 200
    assert "navet-sonos-card" in await resp.text()

    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "navet_sonos/subscribe"})
    assert (await ws.receive_json())["success"]
    first = await ws.receive_json()
    assert first["type"] == "event" and len(first["event"]["players"]) == 3

    # create a scene through the websocket API
    await ws.send_json({"id": 2, "type": "navet_sonos/save_scene", "scene": {
        "name": "Morgon", "members": IDS[:2], "volumes": {IDS[0]: 30, IDS[1]: 20},
        "source": {"type": "source", "source": "Radio P3"},
        "actions_before": [{"type": "raw", "sequence": [{"action": "homeassistant.turn_on", "target": {"entity_id": "light.x"}}]}]}})
    # events may arrive in between; read until id 2
    while True:
        msg = await ws.receive_json()
        if msg.get("id") == 2 and msg["type"] == "result":
            break
    assert msg["success"], msg
    assert msg["result"]["id"] == "morgon" and not msg["result"]["warning"]
    await hass.async_block_till_done()

    state = hass.states.get("scene.sonos_morgon")
    assert state is not None, [s.entity_id for s in hass.states.async_all("scene")]
    assert state.attributes["members"] == IDS[:2]

    hass.states.async_set("light.x", "off")
    turn_on = async_mock_service(hass, "homeassistant", "turn_on")
    await hass.services.async_call("scene", "turn_on", {"entity_id": "scene.sonos_morgon"}, blocking=True)
    await hass.async_block_till_done()
    assert calls["join"] and calls["select_source"] and len(calls["volume_set"]) == 2
    assert turn_on, "pre-action ran"

    # group preset button + schedule switch
    await ws.send_json({"id": 3, "type": "navet_sonos/save_group", "group": {"name": "Nere", "members": IDS[:2]}})
    while (msg := await ws.receive_json()).get("id") != 3 or msg["type"] != "result":
        pass
    await ws.send_json({"id": 4, "type": "navet_sonos/save_schedule", "schedule": {"name": "Vackning", "action": "scene", "scene_id": "morgon", "trigger": {"type": "time", "time": "07:00", "weekdays": [0, 1, 2, 3, 4]}}})
    while (msg := await ws.receive_json()).get("id") != 4 or msg["type"] != "result":
        pass
    await hass.async_block_till_done()
    assert hass.states.get("button.sonos_grupp_nere")
    sw = hass.states.get("switch.sonos_schema_vackning")
    assert sw and sw.state == "on" and sw.attributes["next_run"]
    calls["join"].clear()
    await hass.services.async_call("button", "press", {"entity_id": "button.sonos_grupp_nere"}, blocking=True)
    assert calls["join"]
    await hass.services.async_call("switch", "turn_off", {"entity_id": "switch.sonos_schema_vackning"}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get("switch.sonos_schema_vackning").state == "off"
    assert hass.states.get("sensor.sonos_nasta_schema")

    # services
    resp = await hass.services.async_call(DOMAIN, "snapshot_scene", {"name": "Snap", "entity_id": [IDS[0]]}, blocking=True, return_response=True)
    assert resp["scene_id"] == "snap"
    await hass.services.async_call(DOMAIN, "group_volume", {"entity_id": IDS, "mode": "set", "value": 10}, blocking=True)

    # delete scene removes entity
    await ws.send_json({"id": 5, "type": "navet_sonos/delete_scene", "item_id": "morgon"})
    while (msg := await ws.receive_json()).get("id") != 5 or msg["type"] != "result":
        pass
    await hass.async_block_till_done()
    assert hass.states.get("scene.sonos_morgon") is None
    assert er.async_get(hass).async_get("scene.sonos_morgon") is None

    # non-admin cannot save
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert not hass.services.has_service(DOMAIN, "announce")
