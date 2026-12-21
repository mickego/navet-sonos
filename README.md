# Navet Sonos

A modern scenario, group and announcement layer on top of Home Assistant's built-in **Sonos** integration, with a set of good-looking, configurable Lovelace cards and a full sidebar panel.

* **One-tap scenarios** – every scenario is a real `scene.*` entity you can trigger from automations, switches, scripts, voice assistants…
* **Painless grouping** – add or remove rooms with a single tap, control volume per room or for the whole group (proportional, so the balance between rooms is kept), save groups with names.
* **Speak information** – compose spoken messages from text, entities (with units, attributes, translated states), weather, time, date, greetings and Jinja templates.
* **Run anything** – a scenario can start automations, scripts, scenes, devices and any service before and/or after the music starts (the native Home Assistant action editor is used).
* **Schedules** – clock, weekdays, one-off or yearly dates, sunrise/sunset with offset, optional condition.
* **Smart extras** – soft start (fade-in), sleep timer with fade-out, quick timers ("start scenario in 15 min"), "save what is playing as a scenario", party mode, pause everything, say-something box on the player.

## Installation

### HACS / Marketplace (custom repository)
1. Add `https://github.com/mickego/navet-sonos` as a custom repository (category *Integration*).
2. Download **Navet Sonos**, restart Home Assistant.
3. *Settings → Devices & services → Add integration → Navet Sonos*.

### Manual
Copy `custom_components/navet_sonos` to `<config>/custom_components/navet_sonos`, restart, add the integration.

The built-in **Sonos** integration must already be set up. The cards are loaded automatically on every dashboard – no resource entry is needed. A **Sonos** entry also appears in the sidebar (can be disabled/renamed in the integration options).

## Options

| Option | Description |
|---|---|
| Default TTS engine | Used for spoken text (e.g. `tts.google_translate_en_com`, Nabu Casa Cloud, Piper…). First TTS entity is used if empty. |
| Speech language | Empty = Home Assistant language. Spoken date, time, greeting and units are built in for sv, en, de, nb, da, fi, fr and es. |
| Default announcement volume | Used when a scenario/service does not set its own. |
| Sidebar panel / title | Show the full Sonos panel in the sidebar. |
| Hide these speakers | Speakers that should not appear anywhere. |

## Cards

All cards are available in the card picker. Add them from the UI or YAML.

| Card | Type | Main options |
|---|---|---|
| All-in-one | `custom:navet-sonos-card` | `tabs` (`overview`, `scenes`, `rooms`, `now`, `browse`, `schedule`), `default_tab`, `title`, `accent`, `language` |
| Scenes | `custom:navet-sonos-scenes-card` | `style` (`tiles`/`compact`/`list`), `columns`, `scenes` (ids to show), `show_edit` |
| Rooms & groups | `custom:navet-sonos-rooms-card` | `show_saved`, `show_edit` |
| Player | `custom:navet-sonos-player-card` | `entity` (pin to one speaker's group), `accent` |
| Browser | `custom:navet-sonos-browser-card` | – |
| Schedule | `custom:navet-sonos-schedule-card` | – |

Common options: `accent` (CSS colour), `language` (`auto`, `sv`, `en`, `de`, `nb`, `da`, `fi`, `fr`, `es`; `auto` follows the Home Assistant user language), `title`. Editing (create/edit/delete scenarios, groups, schedules) is only offered to administrators. See `dashboard/navet_sonos_dashboard.yaml` for ready-made views.

### Scenarios
Create them with the ✎ button on the scenes card. A scenario contains:

* **Rooms & volume** – which rooms form the group, main room, optional per-room volume, soft start, "remove other rooms from the group", "pause other groups".
* **Source** – keep playing, pause, a Sonos source/favourite, or any media picked from the media browser or pasted as a link (Spotify, Apple Music, Deezer, Tidal, Sonos share links, web-radio / stream URLs). A built-in **web-radio catalogue** (powered by radio-browser.info, searchable by name, country and genre) is available in the Browse tab and via *Choose web radio* in the scene editor. Shuffle and repeat can be set.
* **Speech** – before or after the music starts, on chosen speakers and volume. Build the text from parts (text, entity, template, time, date, greeting, weather) or write a free Jinja template.
* **Actions** – the native action editor, run before and/or after.

*Save current* on the scenes card captures the speakers, volumes and source that are playing right now.

Every scenario creates `scene.sonos_<name>`. Every saved group creates `button.sonos_grupp_<name>`; every schedule creates `switch.sonos_schema_<name>`. Extra sensors: `sensor.sonos_nasta_schema`, `sensor.sonos_senaste_scenario`.

## Services

| Service | Purpose |
|---|---|
| `navet_sonos.activate_scene` | `scene` (id or name), `skip_speech` |
| `navet_sonos.activate_group` | `group` (id or name) |
| `navet_sonos.group` | `coordinator`, `members`, `exclusive` |
| `navet_sonos.ungroup` / `ungroup_all` / `party_mode` / `pause_all` | Grouping helpers |
| `navet_sonos.group_volume` | `entity_id`, `mode` (`set`, `relative`, `proportional`), `value` |
| `navet_sonos.announce` | `entity_id`, `message` (template) and/or `parts`, `volume`, `tts_entity`, `language`, `media_id` – returns `spoken_text` |
| `navet_sonos.snapshot_scene` | Save the current state as a new scenario – returns `scene_id` |
| `navet_sonos.sleep_timer` / `cancel_sleep_timer` | Fade out and pause after N minutes |
| `navet_sonos.start_timer` / `cancel_timers` | Start a scenario in N minutes |
| `navet_sonos.run_schedule` | Run a schedule's action now |

Events: `navet_sonos_scene_activated`, `navet_sonos_group_activated`, `navet_sonos_schedule_fired`.

### Examples

```yaml
# Speak the weather and a calendar-like template in the kitchen
action: navet_sonos.announce
data:
  entity_id: media_player.kitchen
  volume: 40
  parts:
    - { type: greeting }
    - { type: date }
    - { type: weather, entity_id: weather.home }
    - { type: entity, entity_id: sensor.outdoor_temperature, prefix: "Outside it is" }
  message: "{{ states('sensor.dishwasher_status') }}"
```

```yaml
# Start a scenario from any automation
action: scene.turn_on
target:
  entity_id: scene.sonos_morning
```

## Notes on music services

Home Assistant's Sonos integration does not expose third-party music services for browsing. Navet Sonos therefore gives you every route Home Assistant allows: **Sonos Favourites** (anything you saved as a favourite from Spotify, Apple Music, TuneIn, Sveriges Radio, … appears there), Sonos playlists and library, all Home Assistant media sources (e.g. radio-browser, Spotify integration) and **pasted share links / stream URLs**. The services found on your Sonos system are listed in the Browse tab for reference.

## Development

* `custom_components/navet_sonos/frontend/navet-sonos.js` is a single dependency-free bundle (web components).
* Data is stored in `.storage/navet_sonos.data` and edited through the cards (WebSocket API `navet_sonos/*`).

## License

MIT


### Web radio

The *Web radio* mode in the Browse tab searches the free [radio-browser.info](https://www.radio-browser.info) directory. Stations are played on Sonos using the radio URI scheme (`x-rincon-mp3radio://`), playlist files (.pls/.m3u) and redirects are resolved first. Home Assistant needs internet access to radio-browser.info for the search. The `navet_sonos/radio_search` WebSocket command and the `navet_sonos.play_media` service are available for custom use.
