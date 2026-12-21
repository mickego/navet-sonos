import asyncio

import aiohttp
from aiohttp import web

import custom_components.navet_sonos.radio as radio


def test_radio_search_local_mirror(monkeypatch, socket_enabled):
    async def run():
        seen = {}

        async def search(request):
            seen.update(request.query)
            return web.json_response([
                {"stationuuid": "a", "name": "P4 Dalarna", "url_resolved": "http://s.example/p4", "codec": "mp3", "bitrate": 192, "countrycode": "SE", "tags": "local,music,x,y"},
                {"stationuuid": "a2", "name": "P4 Dalarna", "url_resolved": "http://s.example/p4"},  # duplicate
                {"stationuuid": "b", "name": "No url", "url_resolved": ""},
                {"stationuuid": "c", "name": "Bad scheme", "url_resolved": "mms://x"},
            ])

        app = web.Application(); app.router.add_get("/json/stations/search", search)
        runner = web.AppRunner(app); await runner.setup(); site = web.TCPSite(runner, "127.0.0.1", 0); await site.start()
        port = site._server.sockets[0].getsockname()[1]
        sess = aiohttp.ClientSession()
        import homeassistant.helpers.aiohttp_client as ac
        monkeypatch.setattr(ac, "async_get_clientsession", lambda hass: sess)
        monkeypatch.setattr(radio, "MIRRORS", (f"http://127.0.0.1:{port}",))
        radio._cache.clear()
        out = await radio.async_search(None, "p4", "se", "")
        await sess.close(); await runner.cleanup()
        return out, seen

    out, seen = asyncio.run(run())
    assert len(out) == 1 and out[0]["name"] == "P4 Dalarna" and out[0]["codec"] == "MP3" and out[0]["tags"] == ["local", "music", "x"]
    assert seen["name"] == "p4" and seen["countrycode"] == "SE" and seen["hidebroken"] == "true"
