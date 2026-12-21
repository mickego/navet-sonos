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


def test_parse_playlist():
    from custom_components.navet_sonos.manager import parse_playlist

    assert parse_playlist("[playlist]\nNumberOfEntries=1\nFile1=http://s.example/p4.aac\nTitle1=P4\n") == "http://s.example/p4.aac"
    assert parse_playlist("#EXTM3U\n#EXTINF:-1,P4\nhttps://s.example/p4\n") == "https://s.example/p4"
    assert parse_playlist('<asx><entry><ref href="http://s.example/a.wma"/></entry></asx>') == "http://s.example/a.wma"
    assert parse_playlist("nothing here") is None
