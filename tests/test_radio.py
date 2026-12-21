from custom_components.navet_sonos.manager import radio_uri


def test_radio_uri():
    assert radio_uri("http://stream.example.se/p3.mp3") == "x-rincon-mp3radio://stream.example.se/p3.mp3"
    assert radio_uri("https://live.example.se:8000/stream?x=1") == "x-rincon-mp3radio://live.example.se:8000/stream?x=1"
    assert radio_uri("https://a.example/live/index.m3u8") == "hls-radio://a.example/live/index.m3u8"
    assert radio_uri("https://open.spotify.com/playlist/abc") is None
    assert radio_uri("https://music.apple.com/se/album/x/1") is None
    assert radio_uri("https://tidal.com/browse/album/1") is None
    assert radio_uri("http://x.example/list.pls") is None
    assert radio_uri("media-source://radio_browser/abc") is None
    assert radio_uri("S:123") is None
    assert radio_uri("https://myha.example.com/local/x.mp3", "myha.example.com") is None
