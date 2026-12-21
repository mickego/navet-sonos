/* Navet Sonos - cards and panel for the Navet Sonos Home Assistant integration. */
(() => {
"use strict";
if (window.__navetSonosLoaded) return;
window.__navetSonosLoaded = true;
const VERSION = "1.3.0";
const DOMAIN = "navet_sonos";

/* ------------------------------------------------------------------ i18n */
const I18N = {
sv: {
  loading:"Laddar…", not_loaded:"Navet Sonos-integrationen är inte installerad eller startad ännu.", now:"Nu spelas", rooms:"Rum & grupper", scenes:"Scenarier", browse:"Bläddra", schedule:"Schema", overview:"Översikt",
  nothing_playing:"Inget spelas", idle:"Ingen musik", playing:"Spelar", paused:"Pausad", add_room:"Lägg till rum", remove:"Ta bort", party:"Alla rum", ungroup_all:"Avgruppera alla", pause_all:"Pausa alla",
  saved_groups:"Sparade grupper", save_group:"Spara som grupp", group_name:"Namn på gruppen", scene_name:"Namn på scenariot", new_scene:"Nytt scenario", save_current:"Spara nuvarande", edit:"Redigera", done:"Klar", delete:"Ta bort",
  duplicate:"Duplicera", move_left:"Flytta före", move_right:"Flytta efter", confirm_delete:"Ta bort permanent?", cancel:"Avbryt", save:"Spara", ok:"OK", close:"Stäng", yes:"Ja", no:"Nej",
  volume:"Volym", group_volume:"Gruppvolym", mute:"Ljud av", source:"Källa", sleep:"Insomningstimer", sleep_cancel:"Avbryt timer", minutes:"min", say:"Säg något…", say_send:"Tala", speaking:"Pratar…",
  members:"rum", room:"rum", in_group_with:"I grupp med", unchanged:"Oförändrad", keep:"Behåll det som spelas", pause:"Pausa", sonos_source:"Sonos-källa / favorit", media:"Musik, lista eller webbradio",
  tab_basic:"Grund", tab_rooms:"Rum & volym", tab_source:"Källa", tab_speech:"Tal", tab_actions:"Åtgärder", tab_trigger:"När",
  name:"Namn", icon:"Ikon", color:"Färg", image:"Bakgrundsbild (URL)", description:"Beskrivning", fade_in:"Mjuk start (sek)", exclusive:"Ta bort övriga rum från gruppen", stop_others:"Pausa övriga grupper som spelar",
  coordinator:"Huvudrum", include:"Med i scenariot", set_volume:"Sätt volym", from_current:"Hämta från det som spelar nu", shuffle:"Blandat", repeat:"Upprepa", off:"Av", on:"På", all:"Alla", one:"En",
  link_or_url:"Länk eller webbradio-URL", link_help:"Spotify-, Apple Music-, Deezer-, Tidal-länk eller direkt ström (https://…)", pick_from_browser:"Välj från bläddraren", chosen:"Vald", clear:"Rensa",
  speech:"Tal / utrop", speech_enable:"Läs upp information", speech_when:"När", before:"Före musiken", after:"Efter att musiken startat", speech_targets:"Högtalare (tomt = scenariots rum)", speech_volume:"Utropsvolym",
  tts_engine:"TTS-motor", language:"Språk", message:"Fri text / mall", message_help:"Mall, t.ex. Det är {{ states('sensor.ute') }} grader", add_part:"Lägg till del", preview:"Förhandsgranska", test_speak:"Testa nu",
  p_text:"Text", p_entity:"Entitet", p_template:"Mall", p_time:"Klockslag", p_date:"Datum", p_greeting:"Hälsning", p_weather:"Väder", prefix:"Före", suffix:"Efter", attribute:"Attribut (valfritt)", use_name:"Säg namnet",
  actions_before:"Körs före", actions_after:"Körs efter", actions_help:"Starta automationer, skript, enheter, tjänster – precis som i en automation.",
  schedules:"Scheman", new_schedule:"Nytt schema", next_run:"Nästa", never:"–", every_day:"Varje dag", weekdays:"Vardagar", weekend:"Helg", run_once:"Kör bara en gång", enabled:"Aktiv",
  action_scene:"Starta scenario", action_group:"Bygg grupp", action_pause_all:"Pausa allt", action_announce:"Läs upp tal", time:"Klockan", sun_rise:"Soluppgång", sun_set:"Solnedgång", offset:"Förskjutning (min)", date:"Datum (valfritt)", yearly:"Varje år",
  condition:"Villkor (valfritt)", cond_entity:"Entitet", cond_state:"Tillstånd", is:"är", is_not:"är inte", timers:"Snabbtimers", start_in:"Starta om", cancel_timers:"Avbryt alla", sleep_timers:"Insomningstimers",
  services_in_system:"Musiktjänster i ditt Sonos", paste_link:"Klistra in länk och spela", play:"Spela", queue:"Lägg i kön", choose:"Välj", search_here:"Filtrera här…", back:"Bakåt", target_player:"Spela på",
  favorites_hint:"Tips: allt du sparat som Sonos-favorit (Spotify, Apple Music, TuneIn m.fl.) finns under Favoriter.", activated:"Aktiverat", saved:"Sparat", error:"Något gick fel", admin_only:"Kräver administratör",
  none_selected:"Välj minst ett rum", test_ok:"Skickat", scene_count:"scenarier", no_scenes:"Inga scenarier ännu. Skapa ditt första!", no_schedules:"Inga scheman ännu.", no_groups:"Inga sparade grupper.",
  hint_group_tap:"Tryck på ett rum för att lägga till det i gruppen.", warn_actions:"Åtgärderna kunde inte valideras", show_all:"Visa alla", hide:"Dölj", more:"Mer", transport:"Uppspelning",
  new_group:"Ny grupp", show_on_card:"Visa på korten", edit_json:"Redigera som JSON", sonos_tab:"Sonos", radio:"Webbradio", radio_search:"Sök station…", radio_my_country:"Mitt land", radio_worldwide:"Hela världen", radio_none:"Inga stationer hittades", pick_radio:"Välj webbradio", edit_visual:"Visuell redigering", config_entity:"Högtalare", config_title:"Titel", config_columns:"Kolumner", config_style:"Stil", config_tabs:"Flikar", config_edit:"Visa redigering", config_layout:"Layout", config_scenes:"Visa bara dessa scenarier (tomt = alla)", config_accent:"Accentfärg", config_default_tab:"Startflik", config_show_saved:"Visa sparade grupper", config_language:"Språk",
},
en: {
  loading:"Loading…", not_loaded:"The Navet Sonos integration is not installed or started yet.", now:"Now playing", rooms:"Rooms & groups", scenes:"Scenes", browse:"Browse", schedule:"Schedule", overview:"Overview",
  nothing_playing:"Nothing playing", idle:"No music", playing:"Playing", paused:"Paused", add_room:"Add room", remove:"Remove", party:"All rooms", ungroup_all:"Ungroup all", pause_all:"Pause all",
  saved_groups:"Saved groups", save_group:"Save as group", group_name:"Group name", scene_name:"Scene name", new_scene:"New scene", save_current:"Save current", edit:"Edit", done:"Done", delete:"Delete",
  duplicate:"Duplicate", move_left:"Move earlier", move_right:"Move later", confirm_delete:"Delete permanently?", cancel:"Cancel", save:"Save", ok:"OK", close:"Close", yes:"Yes", no:"No",
  volume:"Volume", group_volume:"Group volume", mute:"Mute", source:"Source", sleep:"Sleep timer", sleep_cancel:"Cancel timer", minutes:"min", say:"Say something…", say_send:"Speak", speaking:"Speaking…",
  members:"rooms", room:"room", in_group_with:"Grouped with", unchanged:"Unchanged", keep:"Keep what is playing", pause:"Pause", sonos_source:"Sonos source / favorite", media:"Music, playlist or web radio",
  tab_basic:"Basics", tab_rooms:"Rooms & volume", tab_source:"Source", tab_speech:"Speech", tab_actions:"Actions", tab_trigger:"When",
  name:"Name", icon:"Icon", color:"Color", image:"Background image (URL)", description:"Description", fade_in:"Soft start (sec)", exclusive:"Remove other rooms from the group", stop_others:"Pause other groups that are playing",
  coordinator:"Main room", include:"Include", set_volume:"Set volume", from_current:"Load from what is playing now", shuffle:"Shuffle", repeat:"Repeat", off:"Off", on:"On", all:"All", one:"One",
  link_or_url:"Link or web radio URL", link_help:"Spotify, Apple Music, Deezer, Tidal link or a direct stream (https://…)", pick_from_browser:"Pick from browser", chosen:"Chosen", clear:"Clear",
  speech:"Speech / announcement", speech_enable:"Read out information", speech_when:"When", before:"Before the music", after:"After the music has started", speech_targets:"Speakers (empty = scene rooms)", speech_volume:"Announcement volume",
  tts_engine:"TTS engine", language:"Language", message:"Free text / template", message_help:"Template, e.g. It is {{ states('sensor.outside') }} degrees", add_part:"Add part", preview:"Preview", test_speak:"Test now",
  p_text:"Text", p_entity:"Entity", p_template:"Template", p_time:"Time", p_date:"Date", p_greeting:"Greeting", p_weather:"Weather", prefix:"Before", suffix:"After", attribute:"Attribute (optional)", use_name:"Say the name",
  actions_before:"Run before", actions_after:"Run after", actions_help:"Start automations, scripts, devices, services – just like in an automation.",
  schedules:"Schedules", new_schedule:"New schedule", next_run:"Next", never:"–", every_day:"Every day", weekdays:"Weekdays", weekend:"Weekend", run_once:"Run only once", enabled:"Enabled",
  action_scene:"Start scene", action_group:"Build group", action_pause_all:"Pause everything", action_announce:"Speak text", time:"At", sun_rise:"Sunrise", sun_set:"Sunset", offset:"Offset (min)", date:"Date (optional)", yearly:"Every year",
  condition:"Condition (optional)", cond_entity:"Entity", cond_state:"State", is:"is", is_not:"is not", timers:"Quick timers", start_in:"Start in", cancel_timers:"Cancel all", sleep_timers:"Sleep timers",
  services_in_system:"Music services in your Sonos", paste_link:"Paste link and play", play:"Play", queue:"Add to queue", choose:"Choose", search_here:"Filter here…", back:"Back", target_player:"Play on",
  favorites_hint:"Tip: everything saved as a Sonos favorite (Spotify, Apple Music, TuneIn …) is under Favorites.", activated:"Activated", saved:"Saved", error:"Something went wrong", admin_only:"Administrator required",
  none_selected:"Select at least one room", test_ok:"Sent", scene_count:"scenes", no_scenes:"No scenes yet. Create your first!", no_schedules:"No schedules yet.", no_groups:"No saved groups.",
  hint_group_tap:"Tap a room to add it to the group.", warn_actions:"The actions could not be validated", show_all:"Show all", hide:"Hide", more:"More", transport:"Playback",
  new_group:"New group", show_on_card:"Show on cards", edit_json:"Edit as JSON", sonos_tab:"Sonos", radio:"Web radio", radio_search:"Search station…", radio_my_country:"My country", radio_worldwide:"Worldwide", radio_none:"No stations found", pick_radio:"Pick web radio", edit_visual:"Visual editor", config_entity:"Speaker", config_title:"Title", config_columns:"Columns", config_style:"Style", config_tabs:"Tabs", config_edit:"Show editing", config_layout:"Layout", config_scenes:"Only show these scenes (empty = all)", config_accent:"Accent color", config_default_tab:"Start tab", config_show_saved:"Show saved groups", config_language:"Language",
}};
const DAYS = { sv:["Mån","Tis","Ons","Tors","Fre","Lör","Sön"], en:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], de:["Mo","Di","Mi","Do","Fr","Sa","So"], nb:["Man","Tir","Ons","Tor","Fre","Lør","Søn"], da:["Man","Tir","Ons","Tor","Fre","Lør","Søn"], fi:["Ma","Ti","Ke","To","Pe","La","Su"], fr:["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"], es:["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"] };

/* --------------------------------------------------------------- helpers */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const debounce = (fn, ms) => { let t; const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; d.flush = (...a) => { clearTimeout(t); fn(...a); }; return d; };
const deep = (o) => JSON.parse(JSON.stringify(o ?? null));
const fmtTime = (s) => { s = Math.max(0, Math.round(s || 0)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; };
const icon = (name, cls = "") => `<ha-icon class="${cls}" icon="${esc(name)}"></ha-icon>`;
const uid = () => Math.random().toString(36).slice(2, 8);
const PALETTE = ["#ff7a59", "#f5b83d", "#58c26b", "#2fb7a3", "#3b9cff", "#7a6bff", "#c864ff", "#ff5c8a", "#8892a6"];
const ICONS = ["mdi:speaker-wireless", "mdi:weather-sunny", "mdi:weather-night", "mdi:coffee", "mdi:silverware-fork-knife", "mdi:party-popper", "mdi:movie-open", "mdi:sofa", "mdi:bed", "mdi:run", "mdi:book-open-variant", "mdi:radio", "mdi:guitar-electric", "mdi:meditation", "mdi:baby-face-outline", "mdi:home-heart"];
const hasHaForm = () => !!customElements.get("ha-form");

/* ------------------------------------------------------------ data store */
class NavetData {
  constructor(hass) { this.hass = hass; this.data = null; this.error = null; this.listeners = new Set(); this._subscribe(); }
  static get(hass) {
    const key = hass.connection || hass;
    NavetData._by = NavetData._by || new WeakMap();
    let d = NavetData._by.get(key);
    if (!d) { d = new NavetData(hass); NavetData._by.set(key, d); }
    d.hass = hass;
    return d;
  }
  async _subscribe() {
    try {
      await this.hass.connection.subscribeMessage((msg) => { this.data = msg; this.error = null; this._emit(); }, { type: `${DOMAIN}/subscribe` });
    } catch (err) {
      this.error = (err && err.message) || "not_loaded";
      this._emit();
      setTimeout(() => this._subscribe(), 10000);
    }
  }
  on(cb) { this.listeners.add(cb); return () => this.listeners.delete(cb); }
  _emit() { this.listeners.forEach((cb) => { try { cb(); } catch (e) { console.error("navet-sonos", e); } }); }
  ws(type, payload = {}) { return this.hass.callWS({ type: `${DOMAIN}/${type}`, ...payload }); }
  svc(service, data = {}) { return this.hass.callService(DOMAIN, service, data); }
}

/* ------------------------------------------------------------ player model */
function playerStates(hass, D) {
  const list = [];
  for (const p of (D && D.players) || []) {
    const st = hass.states[p.entity_id];
    if (!st) continue;
    list.push({ ...p, st, name: p.name || st.attributes.friendly_name || p.entity_id });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}
function buildGroups(hass, players) {
  const by = new Map(players.map((p) => [p.entity_id, p]));
  const seen = new Set(), groups = [];
  for (const p of players) {
    if (seen.has(p.entity_id)) continue;
    let members = (p.st.attributes.group_members || []).filter((m) => by.has(m));
    if (!members.length) members = [p.entity_id];
    if (!members.includes(p.entity_id)) members = [p.entity_id];
    members.forEach((m) => seen.add(m));
    const lead = by.get(members[0]) || p;
    groups.push({ lead: lead.entity_id, members: members.map((m) => by.get(m)), st: lead.st, name: members.map((m) => by.get(m).name).join(" + "), id: lead.entity_id });
  }
  const order = { playing: 0, paused: 1, buffering: 0, idle: 2, on: 2, off: 3, standby: 3, unavailable: 4 };
  return groups.sort((a, b) => (order[a.st.state] ?? 3) - (order[b.st.state] ?? 3) || a.name.localeCompare(b.name));
}
const volOf = (p) => { const v = p.st.attributes.volume_level; return v == null ? 0 : Math.round(v * 100); };
const isActive = (st) => ["playing", "buffering"].includes(st.state);
function artUrl(hass, st) {
  const pic = st.attributes.entity_picture_local || st.attributes.entity_picture;
  if (!pic) return "";
  return /^(https?:|data:)/.test(pic) ? pic : (hass.hassUrl ? hass.hassUrl(pic) : pic);
}
function groupVolume(g) { const vs = g.members.map(volOf); return vs.length ? Math.round(vs.reduce((a, b) => a + b, 0) / vs.length) : 0; }
function sceneIsActive(scene, D, hass, groups) {
  const a = D.status && D.status.active_scene;
  if (!a || a.id !== scene.id) return false;
  if (!scene.members.length) return true;
  const g = groups.find((x) => x.lead === scene.coordinator || x.members.some((m) => m.entity_id === scene.coordinator));
  if (!g) return false;
  const ids = g.members.map((m) => m.entity_id).sort().join();
  return ids === [...scene.members].sort().join();
}
