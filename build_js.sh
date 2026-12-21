#!/bin/sh
cd "$(dirname "$0")/frontend-src" && cat 00_core.js 00b_langs.js 01_base.js 02_player.js 03_scenes.js 04_schedule.js 05_editor.js 06_main.js 10_css.js 99_end.js > ../custom_components/navet_sonos/frontend/navet-sonos.js && node --check ../custom_components/navet_sonos/frontend/navet-sonos.js && echo "built $(wc -c < ../custom_components/navet_sonos/frontend/navet-sonos.js) bytes"
