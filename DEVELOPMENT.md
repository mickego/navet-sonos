# Development notes

The shipped UI is `custom_components/navet_sonos/frontend/navet-sonos.js`, a single bundle with no dependencies.
It is built from `frontend-src/` (concatenated in the order given in `build_js.sh`):

```bash
./build_js.sh        # builds the bundle and runs node --check
```

Languages live in `frontend-src/00_core.js` (sv, en) and `frontend-src/00b_langs.js` (de, nb, da, fi, fr, es).
Spoken phrases for the TTS parts are in `speech.py` (sv, en) and `speech_lang.py` (other languages).

Tests (Python, against a real Home Assistant core):

```bash
pip install homeassistant pytest-homeassistant-custom-component
pytest tests
python tests/logic_smoke.py
```

`dev/` holds the headless-Chrome helper scripts used to check the UI (puppeteer-core + jsdom, not required to run the integration).

Releases: bump `version` in `manifest.json` (and `VERSION` in `const.py` and `frontend-src/00_core.js`).
The `Release` workflow creates the GitHub release automatically on push.
