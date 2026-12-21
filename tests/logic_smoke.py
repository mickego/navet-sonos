"""Smoke test of the manager logic against a real HomeAssistant core (no Sonos hardware)."""
import asyncio, sys
from unittest.mock import MagicMock
sys.path.insert(0, "/home/claude/navet-sonos")

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import entity_registry as er, device_registry as dr, area_registry as ar
from homeassistant.util import dt as dt_util
import homeassistant.runner as runner

from custom_components.navet_sonos.store import NavetSonosStore
from custom_components.navet_sonos.manager import NavetSonosManager
from homeassistant.components import tts as _tts
_tts.generate_media_source_id = lambda hass, message, engine=None, language=None, options=None, cache=None: f'media-source://tts/{engine}?message={message}&language={language}'

calls = []

async def main():
    hass = HomeAssistant("/tmp/hacfg")
    hass.config.config_dir = "/tmp/hacfg"
    hass.config.language = "sv"
    await hass.config.async_set_time_zone("Europe/Stockholm") if hasattr(hass.config, "async_set_time_zone") else hass.config.set_time_zone("Europe/Stockholm")
    for mod in (er, dr, ar):
        await mod.async_load(hass)
    reg = er.async_get(hass)
    ids = ["media_player.kok", "media_player.vardagsrum", "media_player.sovrum"]
    for i, eid in enumerate(ids):
        reg.async_get_or_create("media_player", "sonos", f"uid{i}", suggested_object_id=eid.split(".")[1])
        hass.states.async_set(eid, "idle", {"friendly_name": eid.split(".")[1].title(), "volume_level": 0.2 + i / 10,
            "group_members": [eid], "source_list": ["Radio P3", "Line-in"], "source": "Radio P3"})
    hass.states.async_set("sensor.temp_ute", "3.5", {"unit_of_measurement": "°C", "friendly_name": "Ute"})
    hass.states.async_set("weather.hem", "cloudy", {"temperature": 4, "temperature_unit": "°C"})
    hass.states.async_set("tts.google", "unknown", {})

    async def rec(call: ServiceCall):
        calls.append((call.domain, call.service, dict(call.data)))
    for svc in ("join", "unjoin", "volume_set", "select_source", "play_media", "media_pause", "shuffle_set", "repeat_set"):
        hass.services.async_register("media_player", svc, rec)
    async def light(call): calls.append(("light", call.service, dict(call.data)))
    hass.services.async_register("light", "turn_on", light)

    entry = MagicMock(); entry.data = {}; entry.options = {"announce_volume": 40}
    store = NavetSonosStore(hass)
    mgr = NavetSonosManager(hass, entry, store)

    scene = store.save_scene({
        "name": "Morgon", "members": ids[:2], "volumes": {ids[0]: 30, ids[1]: 20},
        "source": {"type": "source", "source": "Radio P3", "shuffle": True},
        "speech": {"enabled": True, "when": "before", "parts": [
            {"type": "greeting"}, {"type": "date"}, {"type": "entity", "entity_id": "sensor.temp_ute", "prefix": "Det är ", "suffix": " ute."},
            {"type": "weather", "entity_id": "weather.hem"}, {"type": "template", "template": "{{ 1 + 1 }} saker"}]},
        "actions_before": [{"type": "service", "service": "light.turn_on", "target": {"entity_id": ["light.x"]}, "data": {"brightness": 50}}, {"type":"delay","seconds":0}],
    })
    assert scene["id"] == "morgon", scene["id"]
    print("validate:", mgr.validate_actions(scene["actions_before"]))
    await mgr.async_activate_scene("Morgon")
    await hass.async_block_till_done()
    for c in calls: print(c)
    names = [(c[0], c[1]) for c in calls]
    assert ("media_player", "join") in names and ("media_player", "volume_set") in names and ("media_player", "select_source") in names
    assert ("light", "turn_on") in names
    pm = [c for c in calls if c[1] == "play_media"][0]
    print("TTS media:", pm[2]["media_content_id"][:120], pm[2].get("extra"))
    assert pm[2]["announce"] and pm[2]["extra"]["volume"] == 40

    # web radio scene with speech before + fade-in
    calls.clear()
    rs = store.save_scene({"name": "Radiotest", "members": ids[:2], "coordinator": ids[0], "volumes": {ids[0]: 30, ids[1]: 30},
        "fade_in": 2, "source": {"type": "media", "media_content_id": "http://stream.example.se/p3.mp3", "media_content_type": "music"},
        "speech": {"enabled": True, "when": "before", "parts": [{"type": "text", "text": "Hej"}]}})
    await mgr.async_activate_scene("Radiotest")
    await hass.async_block_till_done()
    pms = [c for c in calls if c[1] == "play_media"]
    print("radio play_media:", [(c[2]["media_content_id"][:60], c[2].get("announce")) for c in pms])
    assert pms[0][2].get("announce") and not pms[-1][2].get("announce")
    assert pms[-1][2]["media_content_id"] == "x-rincon-mp3radio://stream.example.se/p3.mp3" and pms[-1][2]["entity_id"] == ids[0]

    # stream resolving: playlist + redirect against a local server
    from aiohttp import web
    async def pls(request): return web.Response(text="[playlist]\nFile1=http://127.0.0.1:%d/live\n" % request.app["port"], content_type="audio/x-scpls")
    async def redirect(request): raise web.HTTPFound("/live")
    async def live(request): return web.Response(body=b"\x00" * 10, content_type="audio/aacp")
    app = web.Application(); app.router.add_get("/p4.pls", pls); app.router.add_get("/go", redirect); app.router.add_get("/live", live)
    runner = web.AppRunner(app); await runner.setup(); site = web.TCPSite(runner, "127.0.0.1", 0); await site.start()
    port = site._server.sockets[0].getsockname()[1]; app["port"] = port
    import aiohttp, homeassistant.helpers.aiohttp_client as _ac
    _sess = aiohttp.ClientSession(); _ac.async_get_clientsession = lambda hass: _sess  # bare test hass has no 'network' component
    r1 = await mgr._resolve_stream(f"http://127.0.0.1:{port}/p4.pls"); r2 = await mgr._resolve_stream(f"http://127.0.0.1:{port}/go")
    print("resolved:", r1, r2)
    assert r1 == f"http://127.0.0.1:{port}/live" and r2 == f"http://127.0.0.1:{port}/live"
    await _sess.close(); await runner.cleanup()

    # group volume
    calls.clear()
    await mgr.async_group_volume(ids, "proportional", 40)
    print("proportional:", [(c[2]["entity_id"], round(c[2]["volume_level"], 2)) for c in calls])
    # snapshot
    snap = mgr.build_snapshot([ids[0], ids[1]], "Snap")
    print("snapshot:", snap["members"], snap["volumes"], snap["source"]["type"])
    # schedule next_run
    sched = store.save_schedule({"name": "Väckning", "action": "scene", "scene_id": "morgon",
        "trigger": {"type": "time", "time": "07:00", "weekdays": [0, 1, 2, 3, 4]}})
    nr = mgr.next_run(sched); print("next_run:", nr, nr.strftime("%A"))
    assert nr.hour == 7 and nr.weekday() < 5
    s2 = store.save_schedule({"name": "Jul", "action": "pause_all", "trigger": {"type": "time", "time": "08:00", "date": "2026-12-24", "yearly": True}})
    print("yearly:", mgr.next_run(s2))
    s3 = store.save_schedule({"name": "En gång", "action": "pause_all", "trigger": {"type": "time", "time": "08:00", "date": "2020-01-01"}})
    print("past date once:", mgr.next_run(s3))
    # arm
    mgr.arm_all(); print("next_runs:", mgr.next_runs)
    # timers
    mgr.start_timer("morgon", 1); print("timers:", mgr.status["timers"]); mgr.cancel_timers()
    # delete
    assert store.delete_scene("morgon")
    print("payload keys:", sorted(mgr.payload()))
    await mgr.async_stop()
    await hass.async_stop(force=True)
    print("SMOKE OK")

asyncio.run(main())
