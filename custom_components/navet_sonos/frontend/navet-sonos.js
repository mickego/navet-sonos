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
/* Extra UI languages. Missing keys fall back to English. */
I18N.de = {"loading": "Lädt…", "not_loaded": "Die Navet-Sonos-Integration ist noch nicht installiert oder gestartet.", "now": "Aktuelle Wiedergabe", "rooms": "Räume & Gruppen", "scenes": "Szenen", "browse": "Durchsuchen", "schedule": "Zeitplan", "overview": "Übersicht", "nothing_playing": "Nichts wird abgespielt", "idle": "Keine Musik", "playing": "Spielt", "paused": "Pausiert", "add_room": "Raum hinzufügen", "remove": "Entfernen", "party": "Alle Räume", "ungroup_all": "Alle trennen", "pause_all": "Alle pausieren", "saved_groups": "Gespeicherte Gruppen", "save_group": "Als Gruppe speichern", "group_name": "Name der Gruppe", "scene_name": "Name der Szene", "new_scene": "Neue Szene", "save_current": "Aktuelle speichern", "edit": "Bearbeiten", "done": "Fertig", "delete": "Löschen", "duplicate": "Duplizieren", "move_left": "Früher einordnen", "move_right": "Später einordnen", "confirm_delete": "Endgültig löschen?", "cancel": "Abbrechen", "save": "Speichern", "ok": "OK", "close": "Schließen", "yes": "Ja", "no": "Nein", "volume": "Lautstärke", "group_volume": "Gruppenlautstärke", "mute": "Stumm", "source": "Quelle", "sleep": "Einschlaftimer", "sleep_cancel": "Timer abbrechen", "minutes": "Min.", "say": "Etwas sagen…", "say_send": "Sprechen", "speaking": "Spricht…", "members": "Räume", "room": "Raum", "in_group_with": "In Gruppe mit", "unchanged": "Unverändert", "keep": "Wiedergabe beibehalten", "pause": "Pausieren", "sonos_source": "Sonos-Quelle / Favorit", "media": "Musik, Playlist oder Webradio", "tab_basic": "Allgemein", "tab_rooms": "Räume & Lautstärke", "tab_source": "Quelle", "tab_speech": "Sprache", "tab_actions": "Aktionen", "tab_trigger": "Wann", "name": "Name", "icon": "Symbol", "color": "Farbe", "image": "Hintergrundbild (URL)", "description": "Beschreibung", "fade_in": "Sanfter Start (Sek.)", "exclusive": "Andere Räume aus der Gruppe entfernen", "stop_others": "Andere laufende Gruppen pausieren", "coordinator": "Hauptraum", "include": "Einbeziehen", "set_volume": "Lautstärke setzen", "from_current": "Von aktueller Wiedergabe übernehmen", "shuffle": "Zufall", "repeat": "Wiederholen", "off": "Aus", "on": "An", "all": "Alle", "one": "Eins", "link_or_url": "Link oder Webradio-URL", "link_help": "Spotify-, Apple-Music-, Deezer-, Tidal-Link oder direkter Stream (https://…)", "pick_from_browser": "Im Browser auswählen", "chosen": "Ausgewählt", "clear": "Leeren", "speech": "Sprache / Durchsage", "speech_enable": "Informationen vorlesen", "speech_when": "Wann", "before": "Vor der Musik", "after": "Nachdem die Musik gestartet ist", "speech_targets": "Lautsprecher (leer = Räume der Szene)", "speech_volume": "Lautstärke der Durchsage", "tts_engine": "TTS-Engine", "language": "Sprache", "message": "Freitext / Vorlage", "message_help": "Vorlage, z. B. Es sind {{ states('sensor.aussen') }} Grad", "add_part": "Teil hinzufügen", "preview": "Vorschau", "test_speak": "Jetzt testen", "p_text": "Text", "p_entity": "Entität", "p_template": "Vorlage", "p_time": "Uhrzeit", "p_date": "Datum", "p_greeting": "Begrüßung", "p_weather": "Wetter", "prefix": "Davor", "suffix": "Danach", "attribute": "Attribut (optional)", "use_name": "Namen sagen", "actions_before": "Vorher ausführen", "actions_after": "Danach ausführen", "actions_help": "Automationen, Skripte, Geräte und Dienste starten – genau wie in einer Automation.", "schedules": "Zeitpläne", "new_schedule": "Neuer Zeitplan", "next_run": "Nächste", "never": "–", "every_day": "Jeden Tag", "weekdays": "Werktage", "weekend": "Wochenende", "run_once": "Nur einmal ausführen", "enabled": "Aktiv", "action_scene": "Szene starten", "action_group": "Gruppe bilden", "action_pause_all": "Alles pausieren", "action_announce": "Text sprechen", "time": "Um", "sun_rise": "Sonnenaufgang", "sun_set": "Sonnenuntergang", "offset": "Versatz (Min.)", "date": "Datum (optional)", "yearly": "Jedes Jahr", "condition": "Bedingung (optional)", "cond_entity": "Entität", "cond_state": "Zustand", "is": "ist", "is_not": "ist nicht", "timers": "Schnelltimer", "start_in": "Starten in", "cancel_timers": "Alle abbrechen", "sleep_timers": "Einschlaftimer", "services_in_system": "Musikdienste in deinem Sonos", "paste_link": "Link einfügen und abspielen", "play": "Abspielen", "queue": "Zur Warteschlange", "choose": "Auswählen", "search_here": "Hier filtern…", "back": "Zurück", "target_player": "Abspielen auf", "favorites_hint": "Tipp: Alles, was du als Sonos-Favorit gespeichert hast (Spotify, Apple Music, TuneIn …), findest du unter Favoriten.", "activated": "Aktiviert", "saved": "Gespeichert", "error": "Etwas ist schiefgelaufen", "admin_only": "Administrator erforderlich", "none_selected": "Mindestens einen Raum auswählen", "test_ok": "Gesendet", "scene_count": "Szenen", "no_scenes": "Noch keine Szenen. Erstelle deine erste!", "no_schedules": "Noch keine Zeitpläne.", "no_groups": "Keine gespeicherten Gruppen.", "hint_group_tap": "Tippe auf einen Raum, um ihn zur Gruppe hinzuzufügen.", "warn_actions": "Die Aktionen konnten nicht validiert werden", "show_all": "Alle anzeigen", "hide": "Ausblenden", "more": "Mehr", "transport": "Wiedergabe", "new_group": "Neue Gruppe", "show_on_card": "Auf Karten anzeigen", "config_entity": "Lautsprecher", "config_title": "Titel", "config_columns": "Spalten", "config_style": "Stil", "config_tabs": "Tabs", "config_edit": "Bearbeitung anzeigen", "config_layout": "Layout", "config_scenes": "Nur diese Szenen anzeigen (leer = alle)", "config_accent": "Akzentfarbe", "config_default_tab": "Starttab", "config_show_saved": "Gespeicherte Gruppen anzeigen", "config_language": "Sprache", "sonos_tab": "Sonos", "radio": "Webradio", "radio_search": "Sender suchen…", "radio_my_country": "Mein Land", "radio_worldwide": "Weltweit", "radio_none": "Keine Sender gefunden", "pick_radio": "Webradio wählen"};
I18N.nb = {"loading": "Laster…", "not_loaded": "Navet Sonos-integrasjonen er ikke installert eller startet ennå.", "now": "Spilles nå", "rooms": "Rom og grupper", "scenes": "Scener", "browse": "Bla gjennom", "schedule": "Tidsplan", "overview": "Oversikt", "nothing_playing": "Ingenting spilles", "idle": "Ingen musikk", "playing": "Spiller", "paused": "På pause", "add_room": "Legg til rom", "remove": "Fjern", "party": "Alle rom", "ungroup_all": "Opphev alle grupper", "pause_all": "Pause alle", "saved_groups": "Lagrede grupper", "save_group": "Lagre som gruppe", "group_name": "Navn på gruppen", "scene_name": "Navn på scenen", "new_scene": "Ny scene", "save_current": "Lagre nåværende", "edit": "Rediger", "done": "Ferdig", "delete": "Slett", "duplicate": "Dupliser", "move_left": "Flytt foran", "move_right": "Flytt etter", "confirm_delete": "Slette permanent?", "cancel": "Avbryt", "save": "Lagre", "ok": "OK", "close": "Lukk", "yes": "Ja", "no": "Nei", "volume": "Volum", "group_volume": "Gruppevolum", "mute": "Demp", "source": "Kilde", "sleep": "Sovetimer", "sleep_cancel": "Avbryt timer", "minutes": "min", "say": "Si noe…", "say_send": "Snakk", "speaking": "Snakker…", "members": "rom", "room": "rom", "in_group_with": "I gruppe med", "unchanged": "Uendret", "keep": "Behold det som spilles", "pause": "Pause", "sonos_source": "Sonos-kilde / favoritt", "media": "Musikk, spilleliste eller nettradio", "tab_basic": "Grunnlag", "tab_rooms": "Rom og volum", "tab_source": "Kilde", "tab_speech": "Tale", "tab_actions": "Handlinger", "tab_trigger": "Når", "name": "Navn", "icon": "Ikon", "color": "Farge", "image": "Bakgrunnsbilde (URL)", "description": "Beskrivelse", "fade_in": "Myk start (sek)", "exclusive": "Fjern andre rom fra gruppen", "stop_others": "Sett andre grupper som spiller på pause", "coordinator": "Hovedrom", "include": "Med i scenen", "set_volume": "Sett volum", "from_current": "Hent fra det som spilles nå", "shuffle": "Tilfeldig", "repeat": "Gjenta", "off": "Av", "on": "På", "all": "Alle", "one": "Én", "link_or_url": "Lenke eller nettradio-URL", "link_help": "Spotify-, Apple Music-, Deezer-, Tidal-lenke eller direkte strøm (https://…)", "pick_from_browser": "Velg fra nettleseren", "chosen": "Valgt", "clear": "Tøm", "speech": "Tale / utrop", "speech_enable": "Les opp informasjon", "speech_when": "Når", "before": "Før musikken", "after": "Etter at musikken har startet", "speech_targets": "Høyttalere (tom = scenens rom)", "speech_volume": "Utropsvolum", "tts_engine": "TTS-motor", "language": "Språk", "message": "Fri tekst / mal", "message_help": "Mal, f.eks. Det er {{ states('sensor.ute') }} grader", "add_part": "Legg til del", "preview": "Forhåndsvis", "test_speak": "Test nå", "p_text": "Tekst", "p_entity": "Entitet", "p_template": "Mal", "p_time": "Klokkeslett", "p_date": "Dato", "p_greeting": "Hilsen", "p_weather": "Vær", "prefix": "Før", "suffix": "Etter", "attribute": "Attributt (valgfritt)", "use_name": "Si navnet", "actions_before": "Kjøres før", "actions_after": "Kjøres etter", "actions_help": "Start automasjoner, skript, enheter og tjenester – akkurat som i en automasjon.", "schedules": "Tidsplaner", "new_schedule": "Ny tidsplan", "next_run": "Neste", "never": "–", "every_day": "Hver dag", "weekdays": "Hverdager", "weekend": "Helg", "run_once": "Kjør bare én gang", "enabled": "Aktiv", "action_scene": "Start scene", "action_group": "Bygg gruppe", "action_pause_all": "Pause alt", "action_announce": "Les opp tekst", "time": "Klokken", "sun_rise": "Soloppgang", "sun_set": "Solnedgang", "offset": "Forskyvning (min)", "date": "Dato (valgfritt)", "yearly": "Hvert år", "condition": "Betingelse (valgfritt)", "cond_entity": "Entitet", "cond_state": "Tilstand", "is": "er", "is_not": "er ikke", "timers": "Hurtigtimere", "start_in": "Start om", "cancel_timers": "Avbryt alle", "sleep_timers": "Sovetimere", "services_in_system": "Musikktjenester i din Sonos", "paste_link": "Lim inn lenke og spill", "play": "Spill", "queue": "Legg i køen", "choose": "Velg", "search_here": "Filtrer her…", "back": "Tilbake", "target_player": "Spill på", "favorites_hint": "Tips: alt du har lagret som Sonos-favoritt (Spotify, Apple Music, TuneIn …) finner du under Favoritter.", "activated": "Aktivert", "saved": "Lagret", "error": "Noe gikk galt", "admin_only": "Krever administrator", "none_selected": "Velg minst ett rom", "test_ok": "Sendt", "scene_count": "scener", "no_scenes": "Ingen scener ennå. Lag din første!", "no_schedules": "Ingen tidsplaner ennå.", "no_groups": "Ingen lagrede grupper.", "hint_group_tap": "Trykk på et rom for å legge det til i gruppen.", "warn_actions": "Handlingene kunne ikke valideres", "show_all": "Vis alle", "hide": "Skjul", "more": "Mer", "transport": "Avspilling", "new_group": "Ny gruppe", "show_on_card": "Vis på kortene", "config_entity": "Høyttaler", "config_title": "Tittel", "config_columns": "Kolonner", "config_style": "Stil", "config_tabs": "Faner", "config_edit": "Vis redigering", "config_layout": "Oppsett", "config_scenes": "Vis bare disse scenene (tom = alle)", "config_accent": "Aksentfarge", "config_default_tab": "Startfane", "config_show_saved": "Vis lagrede grupper", "config_language": "Språk", "sonos_tab": "Sonos", "radio": "Nettradio", "radio_search": "Søk etter stasjon…", "radio_my_country": "Mitt land", "radio_worldwide": "Hele verden", "radio_none": "Ingen stasjoner funnet", "pick_radio": "Velg nettradio"};
I18N.da = {"loading": "Indlæser…", "not_loaded": "Navet Sonos-integrationen er endnu ikke installeret eller startet.", "now": "Afspiller nu", "rooms": "Rum og grupper", "scenes": "Scener", "browse": "Gennemse", "schedule": "Tidsplan", "overview": "Oversigt", "nothing_playing": "Intet afspilles", "idle": "Ingen musik", "playing": "Afspiller", "paused": "På pause", "add_room": "Tilføj rum", "remove": "Fjern", "party": "Alle rum", "ungroup_all": "Opløs alle grupper", "pause_all": "Pause alle", "saved_groups": "Gemte grupper", "save_group": "Gem som gruppe", "group_name": "Gruppens navn", "scene_name": "Scenens navn", "new_scene": "Ny scene", "save_current": "Gem nuværende", "edit": "Rediger", "done": "Færdig", "delete": "Slet", "duplicate": "Duplikér", "move_left": "Flyt før", "move_right": "Flyt efter", "confirm_delete": "Slet permanent?", "cancel": "Annullér", "save": "Gem", "ok": "OK", "close": "Luk", "yes": "Ja", "no": "Nej", "volume": "Lydstyrke", "group_volume": "Gruppelydstyrke", "mute": "Lyd fra", "source": "Kilde", "sleep": "Sovetimer", "sleep_cancel": "Annullér timer", "minutes": "min", "say": "Sig noget…", "say_send": "Tal", "speaking": "Taler…", "members": "rum", "room": "rum", "in_group_with": "I gruppe med", "unchanged": "Uændret", "keep": "Behold det, der afspilles", "pause": "Pause", "sonos_source": "Sonos-kilde / favorit", "media": "Musik, afspilningsliste eller netradio", "tab_basic": "Grundlag", "tab_rooms": "Rum og lydstyrke", "tab_source": "Kilde", "tab_speech": "Tale", "tab_actions": "Handlinger", "tab_trigger": "Hvornår", "name": "Navn", "icon": "Ikon", "color": "Farve", "image": "Baggrundsbillede (URL)", "description": "Beskrivelse", "fade_in": "Blød start (sek)", "exclusive": "Fjern andre rum fra gruppen", "stop_others": "Sæt andre afspillende grupper på pause", "coordinator": "Hovedrum", "include": "Med i scenen", "set_volume": "Indstil lydstyrke", "from_current": "Hent fra det, der afspilles nu", "shuffle": "Bland", "repeat": "Gentag", "off": "Fra", "on": "Til", "all": "Alle", "one": "Én", "link_or_url": "Link eller netradio-URL", "link_help": "Spotify-, Apple Music-, Deezer-, Tidal-link eller direkte stream (https://…)", "pick_from_browser": "Vælg i browseren", "chosen": "Valgt", "clear": "Ryd", "speech": "Tale / udråb", "speech_enable": "Læs information op", "speech_when": "Hvornår", "before": "Før musikken", "after": "Efter musikken er startet", "speech_targets": "Højttalere (tom = scenens rum)", "speech_volume": "Udråbslydstyrke", "tts_engine": "TTS-motor", "language": "Sprog", "message": "Fri tekst / skabelon", "message_help": "Skabelon, f.eks. Det er {{ states('sensor.ude') }} grader", "add_part": "Tilføj del", "preview": "Forhåndsvis", "test_speak": "Test nu", "p_text": "Tekst", "p_entity": "Entitet", "p_template": "Skabelon", "p_time": "Klokkeslæt", "p_date": "Dato", "p_greeting": "Hilsen", "p_weather": "Vejr", "prefix": "Før", "suffix": "Efter", "attribute": "Attribut (valgfri)", "use_name": "Sig navnet", "actions_before": "Køres før", "actions_after": "Køres efter", "actions_help": "Start automatiseringer, scripts, enheder og tjenester – præcis som i en automatisering.", "schedules": "Tidsplaner", "new_schedule": "Ny tidsplan", "next_run": "Næste", "never": "–", "every_day": "Hver dag", "weekdays": "Hverdage", "weekend": "Weekend", "run_once": "Kør kun én gang", "enabled": "Aktiv", "action_scene": "Start scene", "action_group": "Opret gruppe", "action_pause_all": "Pause alt", "action_announce": "Læs tekst op", "time": "Klokken", "sun_rise": "Solopgang", "sun_set": "Solnedgang", "offset": "Forskydning (min)", "date": "Dato (valgfri)", "yearly": "Hvert år", "condition": "Betingelse (valgfri)", "cond_entity": "Entitet", "cond_state": "Tilstand", "is": "er", "is_not": "er ikke", "timers": "Hurtigtimere", "start_in": "Start om", "cancel_timers": "Annullér alle", "sleep_timers": "Sovetimere", "services_in_system": "Musiktjenester i din Sonos", "paste_link": "Indsæt link og afspil", "play": "Afspil", "queue": "Føj til kø", "choose": "Vælg", "search_here": "Filtrér her…", "back": "Tilbage", "target_player": "Afspil på", "favorites_hint": "Tip: alt, du har gemt som Sonos-favorit (Spotify, Apple Music, TuneIn …), findes under Favoritter.", "activated": "Aktiveret", "saved": "Gemt", "error": "Noget gik galt", "admin_only": "Kræver administrator", "none_selected": "Vælg mindst ét rum", "test_ok": "Sendt", "scene_count": "scener", "no_scenes": "Ingen scener endnu. Opret din første!", "no_schedules": "Ingen tidsplaner endnu.", "no_groups": "Ingen gemte grupper.", "hint_group_tap": "Tryk på et rum for at føje det til gruppen.", "warn_actions": "Handlingerne kunne ikke valideres", "show_all": "Vis alle", "hide": "Skjul", "more": "Mere", "transport": "Afspilning", "new_group": "Ny gruppe", "show_on_card": "Vis på kortene", "config_entity": "Højttaler", "config_title": "Titel", "config_columns": "Kolonner", "config_style": "Stil", "config_tabs": "Faner", "config_edit": "Vis redigering", "config_layout": "Layout", "config_scenes": "Vis kun disse scener (tom = alle)", "config_accent": "Accentfarve", "config_default_tab": "Startfane", "config_show_saved": "Vis gemte grupper", "config_language": "Sprog", "sonos_tab": "Sonos", "radio": "Netradio", "radio_search": "Søg efter station…", "radio_my_country": "Mit land", "radio_worldwide": "Hele verden", "radio_none": "Ingen stationer fundet", "pick_radio": "Vælg netradio"};
I18N.fi = {"loading": "Ladataan…", "not_loaded": "Navet Sonos -integraatiota ei ole vielä asennettu tai käynnistetty.", "now": "Nyt soi", "rooms": "Huoneet ja ryhmät", "scenes": "Skenaariot", "browse": "Selaa", "schedule": "Aikataulu", "overview": "Yleiskatsaus", "nothing_playing": "Mitään ei soi", "idle": "Ei musiikkia", "playing": "Soi", "paused": "Tauolla", "add_room": "Lisää huone", "remove": "Poista", "party": "Kaikki huoneet", "ungroup_all": "Pura kaikki ryhmät", "pause_all": "Keskeytä kaikki", "saved_groups": "Tallennetut ryhmät", "save_group": "Tallenna ryhmäksi", "group_name": "Ryhmän nimi", "scene_name": "Skenaarion nimi", "new_scene": "Uusi skenaario", "save_current": "Tallenna nykyinen", "edit": "Muokkaa", "done": "Valmis", "delete": "Poista", "duplicate": "Kopioi", "move_left": "Siirrä aiemmaksi", "move_right": "Siirrä myöhemmäksi", "confirm_delete": "Poistetaanko pysyvästi?", "cancel": "Peruuta", "save": "Tallenna", "ok": "OK", "close": "Sulje", "yes": "Kyllä", "no": "Ei", "volume": "Äänenvoimakkuus", "group_volume": "Ryhmän äänenvoimakkuus", "mute": "Mykistä", "source": "Lähde", "sleep": "Uniajastin", "sleep_cancel": "Peruuta ajastin", "minutes": "min", "say": "Sano jotain…", "say_send": "Puhu", "speaking": "Puhuu…", "members": "huonetta", "room": "huone", "in_group_with": "Ryhmässä", "unchanged": "Muuttumaton", "keep": "Säilytä nykyinen toisto", "pause": "Tauko", "sonos_source": "Sonos-lähde / suosikki", "media": "Musiikki, soittolista tai nettiradio", "tab_basic": "Perusasetukset", "tab_rooms": "Huoneet ja äänenvoimakkuus", "tab_source": "Lähde", "tab_speech": "Puhe", "tab_actions": "Toiminnot", "tab_trigger": "Milloin", "name": "Nimi", "icon": "Kuvake", "color": "Väri", "image": "Taustakuva (URL)", "description": "Kuvaus", "fade_in": "Pehmeä aloitus (s)", "exclusive": "Poista muut huoneet ryhmästä", "stop_others": "Keskeytä muut soivat ryhmät", "coordinator": "Päähuone", "include": "Mukana", "set_volume": "Aseta äänenvoimakkuus", "from_current": "Hae nyt soivasta", "shuffle": "Sekoita", "repeat": "Toista", "off": "Pois", "on": "Päällä", "all": "Kaikki", "one": "Yksi", "link_or_url": "Linkki tai nettiradion URL", "link_help": "Spotify-, Apple Music-, Deezer- tai Tidal-linkki tai suora striimi (https://…)", "pick_from_browser": "Valitse selaimesta", "chosen": "Valittu", "clear": "Tyhjennä", "speech": "Puhe / kuulutus", "speech_enable": "Lue tiedot ääneen", "speech_when": "Milloin", "before": "Ennen musiikkia", "after": "Musiikin alettua", "speech_targets": "Kaiuttimet (tyhjä = skenaarion huoneet)", "speech_volume": "Kuulutuksen äänenvoimakkuus", "tts_engine": "TTS-moottori", "language": "Kieli", "message": "Vapaa teksti / malli", "message_help": "Malli, esim. Ulkona on {{ states('sensor.ulko') }} astetta", "add_part": "Lisää osa", "preview": "Esikatsele", "test_speak": "Testaa nyt", "p_text": "Teksti", "p_entity": "Entiteetti", "p_template": "Malli", "p_time": "Kellonaika", "p_date": "Päivämäärä", "p_greeting": "Tervehdys", "p_weather": "Sää", "prefix": "Ennen", "suffix": "Jälkeen", "attribute": "Attribuutti (valinnainen)", "use_name": "Sano nimi", "actions_before": "Suoritetaan ennen", "actions_after": "Suoritetaan jälkeen", "actions_help": "Käynnistä automaatioita, skriptejä, laitteita ja palveluja – aivan kuten automaatiossa.", "schedules": "Aikataulut", "new_schedule": "Uusi aikataulu", "next_run": "Seuraava", "never": "–", "every_day": "Joka päivä", "weekdays": "Arkipäivät", "weekend": "Viikonloppu", "run_once": "Suorita vain kerran", "enabled": "Käytössä", "action_scene": "Käynnistä skenaario", "action_group": "Muodosta ryhmä", "action_pause_all": "Keskeytä kaikki", "action_announce": "Lue teksti ääneen", "time": "Kello", "sun_rise": "Auringonnousu", "sun_set": "Auringonlasku", "offset": "Siirtymä (min)", "date": "Päivämäärä (valinnainen)", "yearly": "Joka vuosi", "condition": "Ehto (valinnainen)", "cond_entity": "Entiteetti", "cond_state": "Tila", "is": "on", "is_not": "ei ole", "timers": "Pikaajastimet", "start_in": "Käynnistä", "cancel_timers": "Peruuta kaikki", "sleep_timers": "Uniajastimet", "services_in_system": "Sonosin musiikkipalvelut", "paste_link": "Liitä linkki ja toista", "play": "Toista", "queue": "Lisää jonoon", "choose": "Valitse", "search_here": "Suodata tästä…", "back": "Takaisin", "target_player": "Toista kohteessa", "favorites_hint": "Vinkki: kaikki Sonos-suosikiksi tallentamasi (Spotify, Apple Music, TuneIn …) löytyy Suosikeista.", "activated": "Aktivoitu", "saved": "Tallennettu", "error": "Jokin meni pieleen", "admin_only": "Vaatii ylläpitäjän", "none_selected": "Valitse vähintään yksi huone", "test_ok": "Lähetetty", "scene_count": "skenaariota", "no_scenes": "Ei vielä skenaarioita. Luo ensimmäinen!", "no_schedules": "Ei vielä aikatauluja.", "no_groups": "Ei tallennettuja ryhmiä.", "hint_group_tap": "Napauta huonetta lisätäksesi sen ryhmään.", "warn_actions": "Toimintoja ei voitu validoida", "show_all": "Näytä kaikki", "hide": "Piilota", "more": "Lisää", "transport": "Toisto", "new_group": "Uusi ryhmä", "show_on_card": "Näytä korteilla", "config_entity": "Kaiutin", "config_title": "Otsikko", "config_columns": "Sarakkeet", "config_style": "Tyyli", "config_tabs": "Välilehdet", "config_edit": "Näytä muokkaus", "config_layout": "Asettelu", "config_scenes": "Näytä vain nämä skenaariot (tyhjä = kaikki)", "config_accent": "Korostusväri", "config_default_tab": "Aloitusvälilehti", "config_show_saved": "Näytä tallennetut ryhmät", "config_language": "Kieli", "sonos_tab": "Sonos", "radio": "Verkkoradio", "radio_search": "Hae asemaa…", "radio_my_country": "Oma maa", "radio_worldwide": "Koko maailma", "radio_none": "Asemia ei löytynyt", "pick_radio": "Valitse verkkoradio"};
I18N.fr = {"loading": "Chargement…", "not_loaded": "L’intégration Navet Sonos n’est pas encore installée ou démarrée.", "now": "En lecture", "rooms": "Pièces et groupes", "scenes": "Scènes", "browse": "Parcourir", "schedule": "Planning", "overview": "Aperçu", "nothing_playing": "Aucune lecture", "idle": "Pas de musique", "playing": "Lecture", "paused": "En pause", "add_room": "Ajouter une pièce", "remove": "Retirer", "party": "Toutes les pièces", "ungroup_all": "Tout dissocier", "pause_all": "Tout mettre en pause", "saved_groups": "Groupes enregistrés", "save_group": "Enregistrer comme groupe", "group_name": "Nom du groupe", "scene_name": "Nom de la scène", "new_scene": "Nouvelle scène", "save_current": "Enregistrer l’actuel", "edit": "Modifier", "done": "Terminé", "delete": "Supprimer", "duplicate": "Dupliquer", "move_left": "Déplacer avant", "move_right": "Déplacer après", "confirm_delete": "Supprimer définitivement ?", "cancel": "Annuler", "save": "Enregistrer", "ok": "OK", "close": "Fermer", "yes": "Oui", "no": "Non", "volume": "Volume", "group_volume": "Volume du groupe", "mute": "Muet", "source": "Source", "sleep": "Minuterie de veille", "sleep_cancel": "Annuler la minuterie", "minutes": "min", "say": "Dites quelque chose…", "say_send": "Parler", "speaking": "Parle…", "members": "pièces", "room": "pièce", "in_group_with": "Groupé avec", "unchanged": "Inchangé", "keep": "Conserver la lecture en cours", "pause": "Pause", "sonos_source": "Source Sonos / favori", "media": "Musique, playlist ou radio web", "tab_basic": "Général", "tab_rooms": "Pièces et volume", "tab_source": "Source", "tab_speech": "Voix", "tab_actions": "Actions", "tab_trigger": "Quand", "name": "Nom", "icon": "Icône", "color": "Couleur", "image": "Image d’arrière-plan (URL)", "description": "Description", "fade_in": "Démarrage progressif (s)", "exclusive": "Retirer les autres pièces du groupe", "stop_others": "Mettre en pause les autres groupes en lecture", "coordinator": "Pièce principale", "include": "Inclure", "set_volume": "Régler le volume", "from_current": "Reprendre depuis la lecture en cours", "shuffle": "Aléatoire", "repeat": "Répéter", "off": "Désactivé", "on": "Activé", "all": "Tout", "one": "Un", "link_or_url": "Lien ou URL de radio web", "link_help": "Lien Spotify, Apple Music, Deezer, Tidal ou flux direct (https://…)", "pick_from_browser": "Choisir dans le navigateur", "chosen": "Choisi", "clear": "Effacer", "speech": "Voix / annonce", "speech_enable": "Lire des informations à voix haute", "speech_when": "Quand", "before": "Avant la musique", "after": "Une fois la musique démarrée", "speech_targets": "Enceintes (vide = pièces de la scène)", "speech_volume": "Volume de l’annonce", "tts_engine": "Moteur TTS", "language": "Langue", "message": "Texte libre / modèle", "message_help": "Modèle, p. ex. Il fait {{ states('sensor.dehors') }} degrés", "add_part": "Ajouter une partie", "preview": "Aperçu", "test_speak": "Tester maintenant", "p_text": "Texte", "p_entity": "Entité", "p_template": "Modèle", "p_time": "Heure", "p_date": "Date", "p_greeting": "Salutation", "p_weather": "Météo", "prefix": "Avant", "suffix": "Après", "attribute": "Attribut (facultatif)", "use_name": "Dire le nom", "actions_before": "Exécuter avant", "actions_after": "Exécuter après", "actions_help": "Lancez des automatisations, scripts, appareils et services – comme dans une automatisation.", "schedules": "Plannings", "new_schedule": "Nouveau planning", "next_run": "Prochain", "never": "–", "every_day": "Tous les jours", "weekdays": "Jours ouvrés", "weekend": "Week-end", "run_once": "Exécuter une seule fois", "enabled": "Actif", "action_scene": "Lancer une scène", "action_group": "Créer un groupe", "action_pause_all": "Tout mettre en pause", "action_announce": "Lire un texte", "time": "À", "sun_rise": "Lever du soleil", "sun_set": "Coucher du soleil", "offset": "Décalage (min)", "date": "Date (facultatif)", "yearly": "Chaque année", "condition": "Condition (facultatif)", "cond_entity": "Entité", "cond_state": "État", "is": "est", "is_not": "n’est pas", "timers": "Minuteries rapides", "start_in": "Démarrer dans", "cancel_timers": "Tout annuler", "sleep_timers": "Minuteries de veille", "services_in_system": "Services musicaux de votre Sonos", "paste_link": "Coller un lien et lire", "play": "Lire", "queue": "Ajouter à la file", "choose": "Choisir", "search_here": "Filtrer ici…", "back": "Retour", "target_player": "Lire sur", "favorites_hint": "Astuce : tout ce que vous avez enregistré en favori Sonos (Spotify, Apple Music, TuneIn …) se trouve dans Favoris.", "activated": "Activé", "saved": "Enregistré", "error": "Une erreur s’est produite", "admin_only": "Administrateur requis", "none_selected": "Sélectionnez au moins une pièce", "test_ok": "Envoyé", "scene_count": "scènes", "no_scenes": "Aucune scène pour l’instant. Créez la première !", "no_schedules": "Aucun planning pour l’instant.", "no_groups": "Aucun groupe enregistré.", "hint_group_tap": "Touchez une pièce pour l’ajouter au groupe.", "warn_actions": "Les actions n’ont pas pu être validées", "show_all": "Tout afficher", "hide": "Masquer", "more": "Plus", "transport": "Lecture", "new_group": "Nouveau groupe", "show_on_card": "Afficher sur les cartes", "config_entity": "Enceinte", "config_title": "Titre", "config_columns": "Colonnes", "config_style": "Style", "config_tabs": "Onglets", "config_edit": "Afficher la modification", "config_layout": "Disposition", "config_scenes": "Afficher seulement ces scènes (vide = toutes)", "config_accent": "Couleur d’accent", "config_default_tab": "Onglet de départ", "config_show_saved": "Afficher les groupes enregistrés", "config_language": "Langue", "sonos_tab": "Sonos", "radio": "Radio web", "radio_search": "Rechercher une station…", "radio_my_country": "Mon pays", "radio_worldwide": "Monde entier", "radio_none": "Aucune station trouvée", "pick_radio": "Choisir une radio web"};
I18N.es = {"loading": "Cargando…", "not_loaded": "La integración Navet Sonos aún no está instalada o iniciada.", "now": "Reproduciendo", "rooms": "Habitaciones y grupos", "scenes": "Escenas", "browse": "Explorar", "schedule": "Programación", "overview": "Resumen", "nothing_playing": "Nada en reproducción", "idle": "Sin música", "playing": "Reproduciendo", "paused": "En pausa", "add_room": "Añadir habitación", "remove": "Quitar", "party": "Todas las habitaciones", "ungroup_all": "Desagrupar todo", "pause_all": "Pausar todo", "saved_groups": "Grupos guardados", "save_group": "Guardar como grupo", "group_name": "Nombre del grupo", "scene_name": "Nombre de la escena", "new_scene": "Nueva escena", "save_current": "Guardar actual", "edit": "Editar", "done": "Listo", "delete": "Eliminar", "duplicate": "Duplicar", "move_left": "Mover antes", "move_right": "Mover después", "confirm_delete": "¿Eliminar de forma permanente?", "cancel": "Cancelar", "save": "Guardar", "ok": "OK", "close": "Cerrar", "yes": "Sí", "no": "No", "volume": "Volumen", "group_volume": "Volumen del grupo", "mute": "Silenciar", "source": "Fuente", "sleep": "Temporizador de apagado", "sleep_cancel": "Cancelar temporizador", "minutes": "min", "say": "Di algo…", "say_send": "Hablar", "speaking": "Hablando…", "members": "habitaciones", "room": "habitación", "in_group_with": "Agrupado con", "unchanged": "Sin cambios", "keep": "Mantener lo que suena", "pause": "Pausa", "sonos_source": "Fuente Sonos / favorito", "media": "Música, lista o radio web", "tab_basic": "General", "tab_rooms": "Habitaciones y volumen", "tab_source": "Fuente", "tab_speech": "Voz", "tab_actions": "Acciones", "tab_trigger": "Cuándo", "name": "Nombre", "icon": "Icono", "color": "Color", "image": "Imagen de fondo (URL)", "description": "Descripción", "fade_in": "Inicio suave (s)", "exclusive": "Quitar las demás habitaciones del grupo", "stop_others": "Pausar otros grupos que estén sonando", "coordinator": "Habitación principal", "include": "Incluir", "set_volume": "Ajustar volumen", "from_current": "Tomar de lo que suena ahora", "shuffle": "Aleatorio", "repeat": "Repetir", "off": "Desactivado", "on": "Activado", "all": "Todo", "one": "Uno", "link_or_url": "Enlace o URL de radio web", "link_help": "Enlace de Spotify, Apple Music, Deezer, Tidal o transmisión directa (https://…)", "pick_from_browser": "Elegir en el explorador", "chosen": "Elegido", "clear": "Borrar", "speech": "Voz / anuncio", "speech_enable": "Leer información en voz alta", "speech_when": "Cuándo", "before": "Antes de la música", "after": "Después de iniciar la música", "speech_targets": "Altavoces (vacío = habitaciones de la escena)", "speech_volume": "Volumen del anuncio", "tts_engine": "Motor TTS", "language": "Idioma", "message": "Texto libre / plantilla", "message_help": "Plantilla, p. ej. Hay {{ states('sensor.exterior') }} grados", "add_part": "Añadir parte", "preview": "Vista previa", "test_speak": "Probar ahora", "p_text": "Texto", "p_entity": "Entidad", "p_template": "Plantilla", "p_time": "Hora", "p_date": "Fecha", "p_greeting": "Saludo", "p_weather": "Tiempo", "prefix": "Antes", "suffix": "Después", "attribute": "Atributo (opcional)", "use_name": "Decir el nombre", "actions_before": "Ejecutar antes", "actions_after": "Ejecutar después", "actions_help": "Inicia automatizaciones, scripts, dispositivos y servicios, igual que en una automatización.", "schedules": "Programaciones", "new_schedule": "Nueva programación", "next_run": "Siguiente", "never": "–", "every_day": "Todos los días", "weekdays": "Días laborables", "weekend": "Fin de semana", "run_once": "Ejecutar solo una vez", "enabled": "Activa", "action_scene": "Iniciar escena", "action_group": "Crear grupo", "action_pause_all": "Pausar todo", "action_announce": "Leer texto", "time": "A las", "sun_rise": "Amanecer", "sun_set": "Atardecer", "offset": "Desfase (min)", "date": "Fecha (opcional)", "yearly": "Cada año", "condition": "Condición (opcional)", "cond_entity": "Entidad", "cond_state": "Estado", "is": "es", "is_not": "no es", "timers": "Temporizadores rápidos", "start_in": "Iniciar en", "cancel_timers": "Cancelar todos", "sleep_timers": "Temporizadores de apagado", "services_in_system": "Servicios de música de tu Sonos", "paste_link": "Pegar enlace y reproducir", "play": "Reproducir", "queue": "Añadir a la cola", "choose": "Elegir", "search_here": "Filtrar aquí…", "back": "Atrás", "target_player": "Reproducir en", "favorites_hint": "Consejo: todo lo que guardes como favorito de Sonos (Spotify, Apple Music, TuneIn …) está en Favoritos.", "activated": "Activado", "saved": "Guardado", "error": "Algo salió mal", "admin_only": "Requiere administrador", "none_selected": "Selecciona al menos una habitación", "test_ok": "Enviado", "scene_count": "escenas", "no_scenes": "Aún no hay escenas. ¡Crea la primera!", "no_schedules": "Aún no hay programaciones.", "no_groups": "No hay grupos guardados.", "hint_group_tap": "Toca una habitación para añadirla al grupo.", "warn_actions": "No se pudieron validar las acciones", "show_all": "Mostrar todo", "hide": "Ocultar", "more": "Más", "transport": "Reproducción", "new_group": "Nuevo grupo", "show_on_card": "Mostrar en las tarjetas", "config_entity": "Altavoz", "config_title": "Título", "config_columns": "Columnas", "config_style": "Estilo", "config_tabs": "Pestañas", "config_edit": "Mostrar edición", "config_layout": "Diseño", "config_scenes": "Mostrar solo estas escenas (vacío = todas)", "config_accent": "Color de acento", "config_default_tab": "Pestaña inicial", "config_show_saved": "Mostrar grupos guardados", "config_language": "Idioma", "sonos_tab": "Sonos", "radio": "Radio web", "radio_search": "Buscar emisora…", "radio_my_country": "Mi país", "radio_worldwide": "En todo el mundo", "radio_none": "No se encontraron emisoras", "pick_radio": "Elegir radio web"};
const LANGS = { sv:"Svenska", en:"English", de:"Deutsch", nb:"Norsk", da:"Dansk", fi:"Suomi", fr:"Français", es:"Español" };
const LOCALES = { sv:"sv-SE", en:"en-GB", de:"de-DE", nb:"nb-NO", da:"da-DK", fi:"fi-FI", fr:"fr-FR", es:"es-ES" };
const normLang = (l) => { l = String(l || "en").toLowerCase().replace("_", "-"); const b = l.slice(0, 2); if (b === "no" || b === "nn") return "nb"; return LANGS[b] ? b : "en"; };
const LANG_OPTIONS = [{ value: "auto", label: "Auto" }, ...Object.entries(LANGS).map(([value, label]) => ({ value, label }))];

/* ------------------------------------------------------------- small dialogs */
function dialog(host, { title, body = "", input = null, ok = "OK", cancel = true }) {
  return new Promise((resolve) => {
    const el = document.createElement("div");
    el.className = "ns-dialog-wrap";
    el.attachShadow({ mode: "open" });
    el.shadowRoot.innerHTML = `<style>${CSS}${EDITOR_CSS}</style>
      <div class="overlay" data-x="bg"><div class="dlg" role="dialog">
        <h3>${esc(title)}</h3>${body ? `<p class="sub">${esc(body)}</p>` : ""}
        ${input != null ? `<input class="txt" type="text" id="in" value="${esc(input)}" placeholder="${esc(host.t("name"))}">` : ""}
        <div class="row end">${cancel ? `<button class="btn flat" data-x="no">${esc(host.t("cancel"))}</button>` : ""}<button class="btn solid" data-x="yes">${esc(ok)}</button></div>
      </div></div>`;
    const done = (v) => { el.remove(); resolve(v); };
    el.shadowRoot.addEventListener("click", (e) => {
      const x = e.target.closest("[data-x]")?.dataset.x;
      if (x === "yes") done(input != null ? el.shadowRoot.getElementById("in").value.trim() || null : true);
      else if (x === "no" || (x === "bg" && e.target.classList.contains("overlay"))) done(input != null ? null : false);
    });
    el.shadowRoot.addEventListener("keydown", (e) => { if (e.key === "Enter") el.shadowRoot.querySelector('[data-x="yes"]').click(); if (e.key === "Escape") done(input != null ? null : false); });
    document.body.appendChild(el);
    setTimeout(() => el.shadowRoot.getElementById("in")?.focus(), 30);
  });
}

/* ------------------------------------------------------------------- views */
class View {
  constructor(host) { this.h = host; }
  get hass() { return this.h.hass; }
  get data() { return this.h.data; }
  get D() { return this.h.data && this.h.data.data; }
  t(k) { return this.h.t(k); }
  sig() { return ""; }
  html() { return ""; }
  handle() { return false; }
  after() {}
  tick() {}
  players() { return playerStates(this.hass, this.D); }
  groups() { return buildGroups(this.hass, this.players()); }
  get title() { return this.h.isMain ? "" : this.h._config.title; }
  get admin() { return !!(this.hass.user && this.hass.user.is_admin); }
  call(domain, service, data) { return this.hass.callService(domain, service, data).catch((e) => this.h.toast((e && e.message) || this.t("error"), true)); }
  media(service, entity_id, extra = {}) { return this.call("media_player", service, { entity_id, ...extra }); }
  svc(service, data) { return this.h.data.svc(service, data).catch((e) => this.h.toast((e && e.message) || this.t("error"), true)); }
}

/* ------------------------------------------------------------------- host */
class NavetHost extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div id="root"></div><div class="toast" id="toast"></div>`;
    this._root = this.shadowRoot.getElementById("root");
    this._config = {};
    this._views = [];
    this._sig = null;
    this._edit = false;
    const map = { click: "data-click", input: "data-input", change: "data-change", keydown: "data-key", pointerdown: "data-down" };
    Object.entries(map).forEach(([type, attr]) => this.shadowRoot.addEventListener(type, (ev) => this._dispatch(type, attr, ev)));
    this._up = () => { if (this._dragging) { this._dragging = false; this.requestRender(); } };
  }
  get defaults() { return {}; }
  setConfig(config) { this._config = { ...this.defaults, ...config }; this._sig = null; this.build(); this.requestRender(); }
  build() {}
  getCardSize() { return 4; }
  set hass(h) { this._hass = h; this._attach(); this.requestRender(); }
  get hass() { return this._hass; }
  get lang() { const l = this._config.language && this._config.language !== "auto" ? this._config.language : (this._hass && ((this._hass.locale && this._hass.locale.language) || this._hass.language)) || "en"; return normLang(l); }
  t(k) { const d = I18N[this.lang]; return d[k] ?? I18N.en[k] ?? k; }
  get days() { return DAYS[this.lang]; }
  connectedCallback() {
    this._attach();
    window.addEventListener("pointerup", this._up); window.addEventListener("touchend", this._up);
    this._timer = setInterval(() => this._views.forEach((v) => v.tick(this._root)), 1000);
  }
  disconnectedCallback() {
    window.removeEventListener("pointerup", this._up); window.removeEventListener("touchend", this._up);
    clearInterval(this._timer);
    if (this._off) { this._off(); this._off = null; }
  }
  _attach() {
    if (!this._hass) return;
    this.data = NavetData.get(this._hass);
    if (!this._off && this.isConnected) this._off = this.data.on(() => this.requestRender());
  }
  requestRender() {
    if (this._pending) return;
    this._pending = true;
    Promise.resolve().then(() => { this._pending = false; this.render(); });
  }
  _busy() {
    if (this._dragging) return true;
    const ae = this.shadowRoot.activeElement;
    return !!(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && ae.type !== "range" && ae.type !== "checkbox");
  }
  views() { return this._views; }
  render(force = false) {
    if (!this._hass || !this.data) return;
    if (!force && this._busy()) return;
    let body;
    if (!this.data.data) {
      body = `<div class="card pad center sub">${this.data.error ? esc(this.t("not_loaded")) : esc(this.t("loading"))}</div>`;
      var sig = "x" + (this.data.error || "");
    } else {
      sig = this.hostSig() + "|" + this.views().map((v) => v.sig()).join("|");
    }
    if (!force && sig === this._sig) return;
    this._sig = sig;
    if (this.data.data) body = this.template();
    this._root.innerHTML = body;
    this.views().forEach((v) => v.after(this._root));
    this._applyAccent();
  }
  hostSig() { return JSON.stringify(this._config) + this.lang + this._edit; }
  _applyAccent() { if (this._config.accent) this.style.setProperty("--ns-accent", this._config.accent); else this.style.removeProperty("--ns-accent"); }
  template() { return this.views().map((v) => v.html()).join(""); }
  _dispatch(type, attr, ev) {
    const path = ev.composedPath ? ev.composedPath() : [ev.target];
    const el = path.find((n) => n && n.hasAttribute && n.hasAttribute(attr));
    if (!el) return;
    const a = el.getAttribute(attr);
    if (type === "pointerdown" && el.type === "range") this._dragging = true;
    if (type === "change" && el.type === "range") { this._dragging = false; setTimeout(() => this.requestRender(), 300); }
    if (this.handleHost && this.handleHost(type, a, el, ev) === true) return;
    for (const v of this.views()) if (v.handle(type, a, el, ev) === true) return;
  }
  toast(msg, bad = false) {
    const t = this.shadowRoot.getElementById("toast");
    if (!t) return;
    t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(this._tt); this._tt = setTimeout(() => { t.className = "toast"; }, 2200);
  }
  askText(title, value = "") { return dialog(this, { title, input: value, ok: this.t("save") }); }
  confirm(title) { return dialog(this, { title, ok: this.t("yes") }); }
  openEditor(mode, item) {
    const ed = document.createElement("navet-sonos-editor");
    ed.setConfig({ language: this._config.language });
    ed.hass = this._hass;
    ed.start(mode, item);
    document.body.appendChild(ed);
    return ed;
  }
}

/* ------------------------------------------------------ shared slider helper */
function sliderHtml(value, attrs, label = "") {
  return `<input type="range" min="0" max="100" step="1" value="${value}" style="--v:${value}%" ${attrs} aria-label="${esc(label)}">`;
}
function bindSlider(view, el, fn) {
  const v = +el.value;
  el.style.setProperty("--v", v + "%");
  const out = el.closest(".vrow") && el.closest(".vrow").querySelector(".val");
  if (out) out.textContent = v;
  view._deb = view._deb || {};
  const key = el.dataset.eid || el.dataset.lead || "x";
  (view._deb[key] = view._deb[key] || debounce(fn, 120))(v);
}

/* ---------------------------------------------------------------- now playing */
class PlayerView extends View {
  group() {
    const groups = this.groups();
    const cfg = this.h._config;
    if (cfg.entity) return groups.find((g) => g.members.some((m) => m.entity_id === cfg.entity));
    return groups.find((g) => g.lead === this.h._sel) || groups.find((g) => isActive(g.st)) || groups[0];
  }
  sig() {
    if (!this.D) return "";
    const g = this.group();
    const groups = this.groups();
    if (!g) return "none";
    const a = g.st.attributes;
    return JSON.stringify([g.lead, g.members.map((m) => [m.entity_id, volOf(m), m.st.attributes.is_volume_muted]), g.st.state, a.media_title, a.media_artist, a.media_album_name,
      a.source, a.entity_picture, a.shuffle, a.repeat, (a.source_list || []).length, this.D.status.sleep_timers, this.h._config.entity ? 0 : groups.map((x) => x.lead + x.members.length), this.h._say || ""]);
  }
  html() {
    const g = this.group();
    const groups = this.groups();
    const cfg = this.h._config;
    if (!g) return `<div class="card pad center sub">${esc(this.t("nothing_playing"))}</div>`;
    const a = g.st.attributes;
    const art = artUrl(this.hass, g.st);
    const playing = isActive(g.st);
    const title = a.media_title || (g.st.state === "idle" || g.st.state === "off" ? this.t("idle") : this.t("nothing_playing"));
    const sub = [a.media_artist, a.media_album_name].filter(Boolean).join(" · ");
    const timers = Object.values((this.D.status && this.D.status.sleep_timers) || {}).filter((x) => x.entities.some((e) => g.members.some((m) => m.entity_id === e)));
    const sources = a.source_list || [];
    const repeat = a.repeat || "off";
    const chips = !cfg.entity && groups.length > 1 ? `<div class="chips scroll">${groups.map((x) => `<button class="chip ${x.lead === g.lead ? "on" : ""}" data-click="sel" data-lead="${esc(x.lead)}">${isActive(x.st) ? icon("mdi:equalizer", "mini") : ""}${esc(x.name)}</button>`).join("")}</div>` : "";
    const members = g.members.map((m) => `<div class="vrow member">
        <button class="ib sm" data-click="mute" data-eid="${esc(m.entity_id)}" aria-label="${esc(this.t("mute"))}">${icon(m.st.attributes.is_volume_muted ? "mdi:volume-off" : "mdi:volume-medium")}</button>
        <span class="vname">${esc(m.name)}</span>${sliderHtml(volOf(m), `data-input="vol" data-eid="${esc(m.entity_id)}"`, m.name)}<span class="val">${volOf(m)}</span>
        ${g.members.length > 1 ? `<button class="ib sm" data-click="leave" data-eid="${esc(m.entity_id)}" aria-label="${esc(this.t("remove"))}">${icon("mdi:close")}</button>` : ""}</div>`).join("");
    return `<div class="card np ${playing ? "is-playing" : ""}" ${art ? `style="--art:url('${esc(art)}')"` : ""}>
      <div class="np-bg"></div>
      <div class="np-in">
        ${chips}
        <div class="np-main">
          <div class="art">${art ? `<img src="${esc(art)}" alt="">` : icon("mdi:music-note", "big")}</div>
          <div class="meta">
            <div class="title">${esc(title)}</div>
            <div class="sub">${esc(sub)}</div>
            <div class="chips"><span class="pill">${icon("mdi:speaker-multiple", "mini")}${esc(g.name)}</span>${a.source ? `<span class="pill">${icon("mdi:music-box-outline", "mini")}${esc(a.source)}</span>` : ""}</div>
          </div>
        </div>
        <div class="prog" data-prog data-pos="${a.media_position ?? ""}" data-upd="${a.media_position_updated_at ? Date.parse(a.media_position_updated_at) : ""}" data-dur="${a.media_duration ?? ""}" data-play="${playing ? 1 : 0}">
          <span class="t0">0:00</span><div class="bar"><i></i></div><span class="t1">0:00</span></div>
        <div class="ctl">
          <button class="ib ${a.shuffle ? "on" : ""}" data-click="shuffle" data-lead="${esc(g.lead)}" aria-label="${esc(this.t("shuffle"))}">${icon("mdi:shuffle-variant")}</button>
          <button class="ib" data-click="prev" data-lead="${esc(g.lead)}">${icon("mdi:skip-previous")}</button>
          <button class="ib big-btn" data-click="pp" data-lead="${esc(g.lead)}">${icon(playing ? "mdi:pause" : "mdi:play")}</button>
          <button class="ib" data-click="next" data-lead="${esc(g.lead)}">${icon("mdi:skip-next")}</button>
          <button class="ib ${repeat !== "off" ? "on" : ""}" data-click="repeat" data-lead="${esc(g.lead)}" data-mode="${esc(repeat)}">${icon(repeat === "one" ? "mdi:repeat-once" : repeat === "all" ? "mdi:repeat" : "mdi:repeat-off")}</button>
        </div>
        ${g.members.length > 1 ? `<div class="vrow main"><button class="ib sm" data-click="gmute" data-lead="${esc(g.lead)}">${icon("mdi:volume-high")}</button><span class="vname">${esc(this.t("group_volume"))}</span>${sliderHtml(groupVolume(g), `data-input="gvol" data-lead="${esc(g.lead)}"`, this.t("group_volume"))}<span class="val">${groupVolume(g)}</span></div>` : ""}
        <div class="members">${members}</div>
        <div class="np-extra">
          ${sources.length ? `<label class="sel">${icon("mdi:music-box-multiple-outline")}<select data-change="source" data-lead="${esc(g.lead)}"><option value="">${esc(this.t("source"))}</option>${sources.map((s) => `<option ${s === a.source ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></label>` : ""}
          ${timers.length ? `<button class="btn flat" data-click="sleep_cancel" data-lead="${esc(g.lead)}">${icon("mdi:timer-off-outline")}<span data-countdown="${esc(timers[0].ends_at)}"></span> · ${esc(this.t("sleep_cancel"))}</button>`
            : `<label class="sel">${icon("mdi:power-sleep")}<select data-change="sleep" data-lead="${esc(g.lead)}"><option value="">${esc(this.t("sleep"))}</option>${[10, 20, 30, 45, 60, 90, 120].map((m) => `<option value="${m}">${m} ${esc(this.t("minutes"))}</option>`).join("")}</select></label>`}
        </div>
        <div class="say"><input class="txt" type="text" id="say" data-key="say_key" data-lead="${esc(g.lead)}" placeholder="${esc(this.t("say"))}" value="${esc(this.h._say || "")}"><button class="btn solid" data-click="say" data-lead="${esc(g.lead)}">${icon("mdi:bullhorn-outline")}${esc(this.t("say_send"))}</button></div>
      </div></div>`;
  }
  gm(lead) { const g = this.groups().find((x) => x.lead === lead); return g ? g.members.map((m) => m.entity_id) : [lead]; }
  handle(type, a, el, ev) {
    const lead = el.dataset.lead, eid = el.dataset.eid;
    if (type === "click") {
      switch (a) {
        case "sel": this.h._sel = lead; this.h._sig = null; this.h.requestRender(); return true;
        case "pp": this.media("media_play_pause", lead); return true;
        case "prev": this.media("media_previous_track", lead); return true;
        case "next": this.media("media_next_track", lead); return true;
        case "shuffle": { const st = this.hass.states[lead]; this.media("shuffle_set", lead, { shuffle: !st.attributes.shuffle }); return true; }
        case "repeat": { const m = { off: "all", all: "one", one: "off" }[el.dataset.mode] || "all"; this.media("repeat_set", lead, { repeat: m }); return true; }
        case "mute": { const st = this.hass.states[eid]; this.media("volume_mute", eid, { is_volume_muted: !st.attributes.is_volume_muted }); return true; }
        case "gmute": { const ids = this.gm(lead); const muted = ids.every((i) => this.hass.states[i].attributes.is_volume_muted); ids.forEach((i) => this.media("volume_mute", i, { is_volume_muted: !muted })); return true; }
        case "leave": this.media("unjoin", eid); return true;
        case "sleep_cancel": this.svc("cancel_sleep_timer", { entity_id: this.gm(lead) }); return true;
        case "say": return this.say(lead);
      }
    }
    if (type === "keydown" && a === "say_key" && ev.key === "Enter") return this.say(lead);
    if (type === "input" && a === "say_key") { this.h._say = el.value; return true; }
    if (type === "input" && a === "vol") { bindSlider(this, el, (v) => this.media("volume_set", eid, { volume_level: v / 100 })); return true; }
    if (type === "input" && a === "gvol") { bindSlider(this, el, (v) => this.svc("group_volume", { entity_id: this.gm(lead), mode: "proportional", value: v })); return true; }
    if (type === "change" && a === "source" && el.value) { this.media("select_source", lead, { source: el.value }); return true; }
    if (type === "change" && a === "sleep" && el.value) { this.svc("sleep_timer", { entity_id: this.gm(lead), minutes: +el.value, fade_seconds: 30 }); this.h.toast(`${this.t("sleep")}: ${el.value} ${this.t("minutes")}`); el.value = ""; return true; }
    return false;
  }
  async say(lead) {
    const inp = this.h.shadowRoot.getElementById("say");
    const msg = ((inp && inp.value) || this.h._say || "").trim();
    if (!msg) return true;
    this.h.toast(this.t("speaking"));
    await this.svc("announce", { entity_id: this.gm(lead), message: msg });
    this.h._say = ""; if (inp) inp.value = "";
    return true;
  }
  tick(root) {
    root.querySelectorAll("[data-prog]").forEach((p) => {
      const pos = parseFloat(p.dataset.pos), dur = parseFloat(p.dataset.dur), upd = parseFloat(p.dataset.upd);
      const bar = p.querySelector(".bar i");
      if (!(dur > 0) || isNaN(pos)) { p.classList.add("none"); return; }
      p.classList.remove("none");
      const cur = clamp(pos + (p.dataset.play === "1" && upd ? (Date.now() - upd) / 1000 : 0), 0, dur);
      bar.style.width = (cur / dur * 100) + "%";
      p.querySelector(".t0").textContent = fmtTime(cur); p.querySelector(".t1").textContent = fmtTime(dur);
    });
    root.querySelectorAll("[data-countdown]").forEach((c) => {
      const left = Math.max(0, (Date.parse(c.dataset.countdown) - Date.now()) / 1000);
      c.textContent = fmtTime(left);
    });
  }
  after(root) { this.tick(root); }
}

/* ------------------------------------------------------------ rooms & groups */
class RoomsView extends View {
  sig() {
    if (!this.D) return "";
    const groups = this.groups();
    return JSON.stringify([groups.map((g) => [g.lead, g.st.state, g.st.attributes.media_title, g.st.attributes.entity_picture, g.members.map((m) => [m.entity_id, volOf(m), m.st.attributes.is_volume_muted])]),
      this.D.groups, this.h._edit, this.h._config.show_saved !== false]);
  }
  html() {
    const groups = this.groups();
    const players = this.players();
    const cfg = this.h._config;
    const saved = this.D.groups || [];
    const edit = this.h._edit && this.admin;
    const savedHtml = cfg.show_saved === false ? "" : `<div class="sect"><span class="lbl">${esc(this.t("saved_groups"))}</span><div class="chips scroll">
        ${saved.map((s) => `<span class="chipwrap"><button class="chip" data-click="agroup" data-id="${esc(s.id)}" style="${s.color ? `--c:${esc(s.color)}` : ""}">${icon(s.icon || "mdi:speaker-multiple", "mini")}${esc(s.name)}<small>${s.members.length}</small></button>${edit ? `<button class="ib xs" data-click="egroup" data-id="${esc(s.id)}">${icon("mdi:pencil")}</button><button class="ib xs" data-click="dgroup" data-id="${esc(s.id)}">${icon("mdi:close")}</button>` : ""}</span>`).join("") || `<span class="sub">${esc(this.t("no_groups"))}</span>`}
        ${edit ? `<button class="chip add" data-click="ngroup">${icon("mdi:plus", "mini")}${esc(this.t("new_group"))}</button>` : ""}
      </div></div>`;
    const cards = groups.map((g) => {
      const a = g.st.attributes, art = artUrl(this.hass, g.st), playing = isActive(g.st);
      const others = players.filter((p) => !g.members.some((m) => m.entity_id === p.entity_id));
      const sub = a.media_title ? [a.media_title, a.media_artist].filter(Boolean).join(" – ") : this.t("idle");
      return `<div class="gcard ${playing ? "is-playing" : ""}">
        <div class="ghead">
          <button class="gart" data-click="selg" data-lead="${esc(g.lead)}" style="${art ? `background-image:url('${esc(art)}')` : ""}">${art ? "" : icon(g.members.length > 1 ? "mdi:speaker-multiple" : "mdi:speaker")}${playing ? '<span class="eq"><i></i><i></i><i></i></span>' : ""}</button>
          <div class="gtitle" data-click="selg" data-lead="${esc(g.lead)}"><b>${esc(g.name)}</b><span class="sub">${esc(sub)}</span></div>
          <button class="ib" data-click="pp" data-lead="${esc(g.lead)}">${icon(playing ? "mdi:pause" : "mdi:play")}</button>
          ${g.members.length > 1 ? `<button class="ib sm" data-click="savegroup" data-lead="${esc(g.lead)}" title="${esc(this.t("save_group"))}">${icon("mdi:bookmark-plus-outline")}</button>` : ""}
        </div>
        ${g.members.length > 1 ? `<div class="vrow main"><span class="vname">${esc(this.t("group_volume"))}</span>${sliderHtml(groupVolume(g), `data-input="gvol" data-lead="${esc(g.lead)}"`, this.t("group_volume"))}<span class="val">${groupVolume(g)}</span></div>` : ""}
        ${g.members.map((m) => `<div class="vrow member"><span class="vname">${esc(m.name)}</span>${sliderHtml(volOf(m), `data-input="vol" data-eid="${esc(m.entity_id)}"`, m.name)}<span class="val">${volOf(m)}</span>
          ${g.members.length > 1 ? `<button class="ib xs" data-click="leave" data-eid="${esc(m.entity_id)}" title="${esc(this.t("remove"))}">${icon("mdi:link-variant-off")}</button>` : ""}</div>`).join("")}
        ${others.length ? `<div class="addrow"><span class="lbl">${icon("mdi:link-plus", "mini")}${esc(this.t("add_room"))}</span><div class="chips">${others.map((p) => `<button class="chip sm" data-click="join" data-lead="${esc(g.lead)}" data-eid="${esc(p.entity_id)}">${esc(p.name)}</button>`).join("")}</div></div>` : ""}
      </div>`;
    }).join("");
    return `<div class="card pad rooms">
      <div class="hdr"><h2>${icon("mdi:speaker-multiple")}${esc(this.title || this.t("rooms"))}</h2><div class="acts">
        <button class="btn flat" data-click="party">${icon("mdi:party-popper")}<span>${esc(this.t("party"))}</span></button>
        <button class="btn flat" data-click="ungroup_all">${icon("mdi:link-off")}<span>${esc(this.t("ungroup_all"))}</span></button>
        <button class="btn flat" data-click="pause_all">${icon("mdi:pause")}<span>${esc(this.t("pause_all"))}</span></button>
        ${this.admin && cfg.show_edit !== false && !cfg.hide_edit ? `<button class="ib ${edit ? "on" : ""}" data-click="toggle_edit">${icon(edit ? "mdi:check" : "mdi:pencil")}</button>` : ""}
      </div></div>
      ${savedHtml}
      <div class="ggrid">${cards}</div></div>`;
  }
  handle(type, a, el, ev) {
    const lead = el.dataset.lead, eid = el.dataset.eid, id = el.dataset.id;
    if (type === "input" && a === "vol") { bindSlider(this, el, (v) => this.media("volume_set", eid, { volume_level: v / 100 })); return true; }
    if (type === "input" && a === "gvol") { const ids = this.groups().find((g) => g.lead === lead).members.map((m) => m.entity_id); bindSlider(this, el, (v) => this.svc("group_volume", { entity_id: ids, mode: "proportional", value: v })); return true; }
    if (type !== "click") return false;
    switch (a) {
      case "pp": this.media("media_play_pause", lead); return true;
      case "leave": this.media("unjoin", eid); return true;
      case "join": this.svc("group", { coordinator: lead, members: [eid], exclusive: false }); return true;
      case "party": this.svc("party_mode"); return true;
      case "ungroup_all": this.svc("ungroup_all"); return true;
      case "pause_all": this.svc("pause_all"); return true;
      case "selg": this.h._sel = lead; if (this.h.goto) this.h.goto("now"); return true;
      case "agroup": this.svc("activate_group", { group: id }); this.h.toast(this.t("activated")); return true;
      case "toggle_edit": this.h._edit = !this.h._edit; this.h._sig = null; this.h.requestRender(); return true;
      case "savegroup": this.saveGroup(lead); return true;
      case "ngroup": this.h.openEditor("group", null); return true;
      case "egroup": this.h.openEditor("group", deep(this.D.groups.find((g) => g.id === id))); return true;
      case "dgroup": this.h.confirm(this.t("confirm_delete")).then((ok) => ok && this.data.ws("delete_group", { item_id: id })); return true;
    }
    return false;
  }
  async saveGroup(lead) {
    const g = this.groups().find((x) => x.lead === lead);
    const name = await this.h.askText(this.t("group_name"), g.name.slice(0, 40));
    if (!name) return;
    const volumes = {}; g.members.forEach((m) => { volumes[m.entity_id] = volOf(m); });
    await this.data.ws("save_group", { group: { name, members: g.members.map((m) => m.entity_id), coordinator: g.lead, volumes: {}, icon: "mdi:speaker-multiple" } });
    this.h.toast(this.t("saved"));
  }
}

/* -------------------------------------------------------------------- scenes */
class ScenesView extends View {
  scenes() {
    const filter = this.h._config.scenes;
    let list = (this.D.scenes || []).filter((s) => s.show_on_card !== false || this.h._edit);
    if (Array.isArray(filter) && filter.length) list = (this.D.scenes || []).filter((s) => filter.includes(s.id));
    return list;
  }
  sig() {
    if (!this.D) return "";
    const groups = this.groups();
    const scenes = this.scenes();
    return JSON.stringify([scenes, scenes.map((s) => sceneIsActive(s, this.D, this.hass, groups)), groups.map((g) => isActive(g.st)), this.D.status.timers, this.h._edit]);
  }
  html() {
    const cfg = this.h._config;
    const groups = this.groups();
    const scenes = this.scenes();
    const edit = this.h._edit && this.admin;
    const style = cfg.style || "tiles";
    const tiles = scenes.map((s, i) => {
      const active = sceneIsActive(s, this.D, this.hass, groups);
      const g = groups.find((x) => x.members.some((m) => m.entity_id === s.coordinator));
      const playing = active && g && isActive(g.st);
      const src = s.source || {};
      const subs = [];
      if (s.members.length) subs.push(`${s.members.length} ${this.t(s.members.length === 1 ? "room" : "members")}`);
      const st = src.title || src.source; if (st) subs.push(st);
      if (s.description) subs.length = 0, subs.push(s.description);
      const timer = (this.D.status.timers || []).find((t) => t.scene_id === s.id);
      return `<div class="tile ${active ? "active" : ""} ${edit ? "editing" : ""}" style="${s.color ? `--c:${esc(s.color)}` : ""}" data-click="${edit ? "noop" : "scene"}" data-id="${esc(s.id)}" role="button" tabindex="0">
        ${s.image ? `<div class="tbg" style="background-image:url('${esc(s.image)}')"></div>` : ""}
        <div class="ticon">${icon(s.icon || "mdi:speaker-wireless")}</div>
        <div class="tname">${esc(s.name)}</div>
        <div class="tsub">${esc(subs.join(" · "))}</div>
        ${playing ? '<span class="eq"><i></i><i></i><i></i></span>' : ""}
        ${timer ? `<span class="pill tm">${icon("mdi:timer-sand", "mini")}<span data-countdown="${esc(timer.at)}"></span></span>` : ""}
        ${edit ? `<div class="tedit"><button class="ib xs" data-click="escene" data-id="${esc(s.id)}">${icon("mdi:pencil")}</button><button class="ib xs" data-click="dupscene" data-id="${esc(s.id)}">${icon("mdi:content-copy")}</button>
          <button class="ib xs" data-click="mv" data-dir="-1" data-id="${esc(s.id)}" ${i === 0 ? "disabled" : ""}>${icon("mdi:chevron-left")}</button><button class="ib xs" data-click="mv" data-dir="1" data-id="${esc(s.id)}" ${i === scenes.length - 1 ? "disabled" : ""}>${icon("mdi:chevron-right")}</button>
          <button class="ib xs" data-click="dscene" data-id="${esc(s.id)}">${icon("mdi:delete-outline")}</button></div>`
          : `<button class="ib xs tmr" data-click="timer" data-id="${esc(s.id)}" title="${esc(this.t("timers"))}">${icon("mdi:timer-outline")}</button>`}
      </div>`;
    }).join("");
    const addTiles = edit ? `<div class="tile add" data-click="nscene" role="button" tabindex="0"><div class="ticon">${icon("mdi:plus")}</div><div class="tname">${esc(this.t("new_scene"))}</div></div>
      <div class="tile add" data-click="snap" role="button" tabindex="0"><div class="ticon">${icon("mdi:camera-outline")}</div><div class="tname">${esc(this.t("save_current"))}</div></div>` : "";
    const cols = cfg.columns ? `grid-template-columns:repeat(${+cfg.columns},1fr)` : "";
    return `<div class="card pad scenes ${esc(style)}">
      <div class="hdr"><h2>${icon("mdi:palette-swatch-variant")}${esc(this.title || this.t("scenes"))}</h2><div class="acts">
        ${(this.D.status.timers || []).length ? `<button class="btn flat" data-click="cancel_timers">${icon("mdi:timer-off-outline")}<span>${esc(this.t("cancel_timers"))}</span></button>` : ""}
        ${this.admin && cfg.show_edit !== false ? `<button class="ib ${edit ? "on" : ""}" data-click="toggle_edit" title="${esc(this.t("edit"))}">${icon(edit ? "mdi:check" : "mdi:pencil")}</button>` : ""}</div></div>
      <div class="tgrid" style="${cols}">${tiles}${addTiles}</div>
      ${!scenes.length && !edit ? `<div class="sub center pad">${esc(this.t("no_scenes"))}</div>` : ""}</div>`;
  }
  handle(type, a, el, ev) {
    const id = el.dataset.id;
    if (type === "keydown" && ev.key === "Enter" && el.dataset.click === "scene") { this.activate(id, el); return true; }
    if (type !== "click") return false;
    switch (a) {
      case "noop": return true;
      case "scene": if (ev.target.closest("[data-click='timer']")) return false; this.activate(id, el); return true;
      case "timer": ev.stopPropagation(); this.askTimer(id); return true;
      case "cancel_timers": this.svc("cancel_timers"); return true;
      case "toggle_edit": this.h._edit = !this.h._edit; this.h._sig = null; this.h.requestRender(); return true;
      case "nscene": this.h.openEditor("scene", null); return true;
      case "escene": this.h.openEditor("scene", deep(this.D.scenes.find((s) => s.id === id))); return true;
      case "dupscene": { const s = deep(this.D.scenes.find((x) => x.id === id)); delete s.id; s.name += " (2)"; this.data.ws("save_scene", { scene: s }); return true; }
      case "dscene": this.h.confirm(this.t("confirm_delete")).then((ok) => ok && this.data.ws("delete_scene", { item_id: id })); return true;
      case "mv": { const ids = this.D.scenes.map((s) => s.id); const i = ids.indexOf(id), j = i + +el.dataset.dir; if (j < 0 || j >= ids.length) return true; [ids[i], ids[j]] = [ids[j], ids[i]]; this.data.ws("reorder", { kind: "scenes", ids }); return true; }
      case "snap": this.snapshot(); return true;
    }
    return false;
  }
  activate(id, el) {
    el.classList.add("pulse");
    setTimeout(() => el.classList.remove("pulse"), 700);
    const name = (this.D.scenes.find((s) => s.id === id) || {}).name || id;
    this.svc("activate_scene", { scene: id });
    this.h.toast(`${this.t("activated")}: ${name}`);
  }
  async askTimer(id) {
    const v = await this.h.askText(`${this.t("start_in")} (${this.t("minutes")})`, "15");
    const m = parseFloat(String(v || "").replace(",", "."));
    if (m > 0) this.svc("start_timer", { scene: id, minutes: m });
  }
  async snapshot() {
    const name = await this.h.askText(this.t("scene_name"), "");
    if (!name) return;
    const draft = await this.data.ws("snapshot", { name });
    if (!draft.members.length) { this.h.toast(this.t("none_selected"), true); return; }
    this.h.openEditor("scene", draft);
  }
  tick(root) { root.querySelectorAll("[data-countdown]").forEach((c) => { const left = Math.max(0, (Date.parse(c.dataset.countdown) - Date.now()) / 1000); c.textContent = fmtTime(left); }); }
  after(root) { this.tick(root); }
}

/* ------------------------------------------------------------------- browser */
class BrowserView extends View {
  constructor(host) { super(host); this.stack = []; this.items = null; this.loading = false; this.error = ""; this.ver = 0; this.services = null; this.target = null; this.link = ""; this.view = "auto"; this.mode = "sonos"; this.rad = { q: "", country: "auto", tag: "", items: null, loading: false, error: "", loaded: false }; }
  bump() { this.ver++; this.h._sig = null; this.h.requestRender(); }
  targetEntity() {
    const groups = this.groups();
    if (this.h.pickTarget) return this.h.pickTarget;
    if (this.target && groups.some((g) => g.lead === this.target)) return this.target;
    const g = groups.find((x) => isActive(x.st)) || groups[0];
    return g ? g.lead : null;
  }
  sig() { return this.D ? JSON.stringify([this.ver, this.targetEntity(), this.groups().map((g) => g.lead + g.name)]) : ""; }
  ensure() {
    if (this.started || !this.targetEntity()) return;
    this.started = true;
    this.load(null, null, this.t("browse"), true);
    if (!this.data.servicesCache) this.data.servicesCache = this.data.ws("music_services").then((r) => r.services).catch(() => []);
    this.data.servicesCache.then((s) => { this.services = s; this.bump(); });
  }
  async load(id, type, title, reset = false) {
    const entity = this.targetEntity();
    if (!entity) return;
    this.loading = true; this.error = ""; this.bump();
    try {
      const msg = { type: "media_player/browse_media", entity_id: entity };
      if (id) { msg.media_content_id = id; msg.media_content_type = type; }
      const res = await this.hass.callWS(msg);
      if (reset) this.stack = [];
      this.stack.push({ title: title || res.title, id, type });
      this.items = res.children || [];
      this.cls = res.children_media_class || "";
    } catch (e) { this.error = (e && e.message) || this.t("error"); }
    this.loading = false; this.bump();
  }
  thumb(u) { return u ? (/^(https?:|data:)/.test(u) ? u : (this.hass.hassUrl ? this.hass.hassUrl(u) : u)) : ""; }
  html() {
    this.ensure();
    const groups = this.groups();
    const picker = !!this.h.pickCallback;
    const items = this.items || [];
    const grid = this.view === "grid" || (this.view === "auto" && items.filter((i) => i.thumbnail).length > items.length / 2);
    const crumbs = this.stack.map((s, i) => `<button class="crumb ${i === this.stack.length - 1 ? "last" : ""}" data-click="crumb" data-i="${i}">${esc(s.title)}</button>`).join('<span class="sep">›</span>');
    const rows = items.map((it, i) => {
      const th = this.thumb(it.thumbnail);
      return `<div class="bitem ${grid ? "g" : ""}" data-title="${esc((it.title || "").toLowerCase())}">
        <div class="bthumb ${it.can_expand ? "dir" : ""}" ${it.can_expand ? `data-click="open" data-i="${i}"` : ""} style="${th ? `background-image:url('${esc(th)}')` : ""}">${th ? "" : icon(it.can_expand ? "mdi:folder-music-outline" : "mdi:music-note")}</div>
        <div class="btitle" ${it.can_expand ? `data-click="open" data-i="${i}"` : ""}>${esc(it.title)}</div>
        <div class="bacts">${it.can_play ? (picker ? `<button class="btn solid sm" data-click="pick" data-i="${i}">${esc(this.t("choose"))}</button>` : `<button class="ib sm" data-click="play" data-i="${i}" title="${esc(this.t("play"))}">${icon("mdi:play")}</button><button class="ib sm" data-click="queue" data-i="${i}" title="${esc(this.t("queue"))}">${icon("mdi:playlist-plus")}</button>`) : ""}</div></div>`;
    }).join("");
    const sonosBody = `${this.services && this.services.length ? `<div class="sect"><span class="lbl">${esc(this.t("services_in_system"))}</span><div class="chips">${this.services.map((s) => `<span class="pill">${esc(s)}</span>`).join("")}</div><div class="sub small">${esc(this.t("favorites_hint"))}</div></div>` : ""}
      <div class="linkbox"><input class="txt" type="text" id="blink" data-input="blink" data-key="blink_key" placeholder="${esc(this.t("link_or_url"))}" value="${esc(this.link)}">
        ${picker ? `<button class="btn solid" data-click="linkpick">${esc(this.t("choose"))}</button>` : `<button class="btn solid" data-click="linkplay">${icon("mdi:play")}${esc(this.t("paste_link"))}</button>`}</div>
      <div class="crumbs">${crumbs}</div>
      <input class="txt" type="search" data-input="bfilter" placeholder="${esc(this.t("search_here"))}">
      ${this.loading ? `<div class="sub center pad">${esc(this.t("loading"))}</div>` : this.error ? `<div class="sub center pad bad">${esc(this.error)}</div>` : `<div class="blist ${grid ? "grid" : ""}">${rows}</div>`}`;
    return `<div class="card pad browser">
      <div class="hdr"><h2>${icon("mdi:folder-music")}${esc(this.title || this.t("browse"))}</h2><div class="acts">
        ${picker ? "" : `<label class="sel">${icon("mdi:speaker")}<select data-change="btarget">${groups.map((g) => `<option value="${esc(g.lead)}" ${g.lead === this.targetEntity() ? "selected" : ""}>${esc(g.name)}</option>`).join("")}</select></label>`}
        <button class="ib" data-click="toggle_view">${icon(grid ? "mdi:view-list" : "mdi:view-grid")}</button></div></div>
      <div class="rgroup modes"><button class="rbtn ${this.mode === "sonos" ? "on" : ""}" data-click="bmode" data-m="sonos">${icon("mdi:speaker")}<span>${esc(this.t("sonos_tab"))}</span></button><button class="rbtn ${this.mode === "radio" ? "on" : ""}" data-click="bmode" data-m="radio">${icon("mdi:radio-tower")}<span>${esc(this.t("radio"))}</span></button></div>
      ${this.mode === "radio" ? this.radioHtml(picker) : sonosBody}
    </div>`;
  }
  radioHtml(picker) {
    const r = this.rad;
    if (!r.loaded && !r.loading) this.radioSearch();
    const tags = ["pop", "rock", "news", "jazz", "classical", "dance", "country", "kids"];
    const countries = ["auto", "", "SE", "NO", "DK", "FI", "DE", "GB", "US", "FR", "ES", "IT", "NL"];
    const cname = (c) => {
      if (c === "auto") return this.t("radio_my_country");
      if (!c) return this.t("radio_worldwide");
      try { return new Intl.DisplayNames([this.lang], { type: "region" }).of(c); } catch (e) { return c; }
    };
    const rows = (r.items || []).map((st, i) => `<div class="bitem ritem">
      <div class="bthumb" style="${st.favicon ? `background-image:url('${esc(st.favicon)}')` : ""}">${st.favicon ? "" : icon("mdi:radio")}</div>
      <div class="btitle"><b>${esc(st.name)}</b><span class="sub small">${esc([st.codec, st.bitrate ? st.bitrate + " kbps" : "", st.country, st.tags.join(", ")].filter(Boolean).join(" · "))}</span></div>
      <div class="bacts">${picker ? `<button class="btn solid sm" data-click="rpick" data-i="${i}">${esc(this.t("choose"))}</button>` : `<button class="ib sm" data-click="rplay" data-i="${i}" title="${esc(this.t("play"))}">${icon("mdi:play")}</button>`}</div></div>`).join("");
    const state = r.loading ? `<div class="sub center pad">${esc(this.t("loading"))}</div>` : r.error ? `<div class="sub center pad bad">${esc(r.error)}</div>` : (r.items && !r.items.length ? `<div class="sub center pad">${esc(this.t("radio_none"))}</div>` : `<div class="blist">${rows}</div>`);
    return `<div class="radio">
      <div class="linkbox"><input class="txt" type="search" id="rq" data-input="rq" data-key="rq_key" placeholder="${esc(this.t("radio_search"))}" value="${esc(r.q)}">
        <label class="sel"><select data-change="rcountry">${countries.map((c) => `<option value="${c}" ${r.country === c ? "selected" : ""}>${esc(cname(c))}</option>`).join("")}</select></label>
        <button class="btn solid" data-click="rsearch">${icon("mdi:magnify")}</button></div>
      <div class="chips">${tags.map((tg) => `<button class="chip sm ${r.tag === tg ? "on" : ""}" data-click="rtag" data-tag="${tg}">${esc(tg)}</button>`).join("")}</div>
      ${state}
      <div class="sub small center">radio-browser.info</div></div>`;
  }
  async radioSearch() {
    const r = this.rad;
    r.loading = true; r.error = ""; r.loaded = true; this.bump();
    try {
      const res = await this.data.ws("radio_search", { query: r.q.trim(), country: r.country, tag: r.tag });
      r.items = res.stations || [];
    } catch (e) { r.items = []; r.error = (e && e.message) || this.t("error"); }
    r.loading = false; this.bump();
  }
  handle(type, a, el, ev) {
    const item = el.dataset.i != null ? (this.items || [])[+el.dataset.i] : null;
    const st = el.dataset.i != null ? (this.rad.items || [])[+el.dataset.i] : null;
    if (type === "input" && a === "rq") { this.rad.q = el.value; return true; }
    if (type === "keydown" && a === "rq_key" && ev.key === "Enter") { this.radioSearch(); return true; }
    if (type === "change" && a === "rcountry") { this.rad.country = el.value; this.radioSearch(); return true; }
    if (type === "input" && a === "bfilter") { const q = el.value.toLowerCase(); this.h._root.querySelectorAll(".bitem").forEach((n) => { n.style.display = n.dataset.title.includes(q) ? "" : "none"; }); return true; }
    if (type === "input" && a === "blink") { this.link = el.value; return true; }
    if (type === "keydown" && a === "blink_key" && ev.key === "Enter") { return this.h.pickCallback ? this.linkPick() : this.linkPlay(); }
    if (type === "change" && a === "btarget") { this.target = el.value; this.started = false; this.bump(); return true; }
    if (type !== "click") return false;
    switch (a) {
      case "bmode": this.mode = el.dataset.m; this.bump(); return true;
      case "rsearch": this.radioSearch(); return true;
      case "rtag": this.rad.tag = this.rad.tag === el.dataset.tag ? "" : el.dataset.tag; this.radioSearch(); return true;
      case "rplay": this.svc("play_media", { entity_id: this.targetEntity(), media_content_id: st.url, media_content_type: "music" }); this.h.toast(`${this.t("play")}: ${st.name}`); return true;
      case "rpick": this.h.pickCallback({ media_content_id: st.url, media_content_type: "music", title: st.name, thumbnail: st.favicon || "" }); return true;
      case "toggle_view": this.view = this.view === "grid" ? "list" : "grid"; this.bump(); return true;
      case "crumb": { const s = this.stack[+el.dataset.i]; this.stack = this.stack.slice(0, +el.dataset.i); this.load(s.id, s.type, s.title); return true; }
      case "open": this.load(item.media_content_id, item.media_content_type, item.title); return true;
      case "play": this.play(item, "replace"); return true;
      case "queue": this.play(item, "add"); return true;
      case "pick": this.h.pickCallback({ media_content_id: item.media_content_id, media_content_type: item.media_content_type, title: item.title, thumbnail: item.thumbnail || "" }); return true;
      case "linkplay": return this.linkPlay();
      case "linkpick": return this.linkPick();
    }
    return false;
  }
  linkPlay() {
    const v = (this.h._root.querySelector("#blink") || {}).value || this.link;
    if (!v.trim()) return true;
    this.svc("play_media", { entity_id: this.targetEntity(), media_content_id: v.trim(), media_content_type: "music" });
    this.h.toast(this.t("activated"));
    return true;
  }
  linkPick() {
    const v = ((this.h._root.querySelector("#blink") || {}).value || this.link).trim();
    if (v) this.h.pickCallback({ media_content_id: v, media_content_type: "music", title: v.replace(/^https?:\/\//, "").slice(0, 60), thumbnail: "" });
    return true;
  }
  play(item, enqueue) {
    const data = { media_content_id: item.media_content_id, media_content_type: item.media_content_type };
    if (enqueue === "add") data.enqueue = "add";
    this.svc("play_media", { entity_id: this.targetEntity(), ...data });
    this.h.toast(`${this.t(enqueue === "add" ? "queue" : "play")}: ${item.title}`);
  }
}

/* ---------------------------------------------------------------- schedules */
function fmtWhen(iso, lang) {
  if (!iso) return "";
  try { return new Date(iso).toLocaleString(LOCALES[lang] || undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return iso; }
}
function scheduleSummary(s, view) {
  const t = (k) => view.t(k);
  const D = view.D, tr = s.trigger, days = view.h.days;
  let target = "";
  if (s.action === "scene") target = `${t("action_scene")}: ${((D.scenes || []).find((x) => x.id === s.scene_id) || {}).name || "?"}`;
  else if (s.action === "group") target = `${t("action_group")}: ${((D.groups || []).find((x) => x.id === s.group_id) || {}).name || "?"}`;
  else if (s.action === "pause_all") target = t("action_pause_all");
  else target = t("action_announce");
  let when = tr.type === "sun" ? `${t(tr.sun_event === "sunrise" ? "sun_rise" : "sun_set")}${tr.offset ? (tr.offset > 0 ? " +" : " ") + tr.offset + " " + t("minutes") : ""}` : tr.time;
  let day = tr.date ? tr.date + (tr.yearly ? " ↻" : "") : !tr.weekdays.length || tr.weekdays.length === 7 ? t("every_day") : tr.weekdays.join() === "0,1,2,3,4" ? t("weekdays") : tr.weekdays.join() === "5,6" ? t("weekend") : tr.weekdays.map((d) => days[d]).join(" ");
  return { target, when: `${day} · ${when}` };
}

class ScheduleView extends View {
  sig() { return this.D ? JSON.stringify([this.D.schedules, this.D.next_runs, this.D.scenes.map((s) => s.id + s.name), this.D.status.timers, this.D.status.sleep_timers, this.h._tsel]) : ""; }
  html() {
    const D = this.D, scheds = D.schedules || [], admin = this.admin;
    const timers = D.status.timers || [], sleeps = Object.values(D.status.sleep_timers || {});
    const names = Object.fromEntries(this.players().map((p) => [p.entity_id, p.name]));
    const rows = scheds.map((s) => {
      const sm = scheduleSummary(s, this);
      const next = D.next_runs[s.id];
      return `<div class="srow ${s.enabled ? "" : "off"}">
        <label class="switch"><input type="checkbox" data-change="stoggle" data-id="${esc(s.id)}" ${s.enabled ? "checked" : ""} ${admin ? "" : "disabled"}><i></i></label>
        <div class="sinfo"><b>${esc(s.name)}</b><span class="sub">${esc(sm.target)}</span><span class="sub">${esc(sm.when)}</span></div>
        <div class="snext sub">${s.enabled && next ? `${esc(this.t("next_run"))}: ${esc(fmtWhen(next, this.h.lang))}` : ""}</div>
        <div class="sacts"><button class="ib sm" data-click="srun" data-id="${esc(s.id)}" title="${esc(this.t("play"))}">${icon("mdi:play")}</button>${admin ? `<button class="ib sm" data-click="sedit" data-id="${esc(s.id)}">${icon("mdi:pencil")}</button><button class="ib sm" data-click="sdel" data-id="${esc(s.id)}">${icon("mdi:delete-outline")}</button>` : ""}</div></div>`;
    }).join("");
    const scenes = D.scenes || [];
    const sel = this.h._tsel && scenes.some((s) => s.id === this.h._tsel) ? this.h._tsel : (scenes[0] || {}).id;
    return `<div class="card pad schedule">
      <div class="hdr"><h2>${icon("mdi:calendar-clock")}${esc(this.title || this.t("schedules"))}</h2><div class="acts">${admin ? `<button class="btn solid" data-click="snew">${icon("mdi:plus")}<span>${esc(this.t("new_schedule"))}</span></button>` : ""}</div></div>
      <div class="slist">${rows || `<div class="sub center pad">${esc(this.t("no_schedules"))}</div>`}</div>
      ${scenes.length ? `<div class="sect"><span class="lbl">${icon("mdi:timer-sand", "mini")}${esc(this.t("timers"))}</span>
        <div class="row wrap"><label class="sel"><select data-change="tsel">${scenes.map((s) => `<option value="${esc(s.id)}" ${s.id === sel ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
        <span class="sub">${esc(this.t("start_in"))}</span>${[5, 15, 30, 60, 120].map((m) => `<button class="chip" data-click="tstart" data-m="${m}" data-id="${esc(sel)}">${m} ${esc(this.t("minutes"))}</button>`).join("")}</div>
        ${timers.map((t) => `<div class="trow">${icon("mdi:timer-sand", "mini")}<b>${esc(t.name)}</b><span data-countdown="${esc(t.at)}"></span><button class="ib xs" data-click="tcancel" data-id="${esc(t.id)}">${icon("mdi:close")}</button></div>`).join("")}</div>` : ""}
      ${sleeps.length ? `<div class="sect"><span class="lbl">${icon("mdi:power-sleep", "mini")}${esc(this.t("sleep_timers"))}</span>
        ${sleeps.map((s) => `<div class="trow">${icon("mdi:power-sleep", "mini")}<b>${esc(s.entities.map((e) => names[e] || e).join(", "))}</b><span data-countdown="${esc(s.ends_at)}"></span><button class="ib xs" data-click="scancel" data-eid="${esc(s.entities[0])}">${icon("mdi:close")}</button></div>`).join("")}</div>` : ""}
    </div>`;
  }
  handle(type, a, el) {
    const id = el.dataset.id, s = (this.D.schedules || []).find((x) => x.id === id);
    if (type === "change" && a === "stoggle" && s) { this.data.ws("save_schedule", { schedule: { ...s, enabled: el.checked } }); return true; }
    if (type === "change" && a === "tsel") { this.h._tsel = el.value; this.h._sig = null; this.h.requestRender(); return true; }
    if (type !== "click") return false;
    switch (a) {
      case "snew": this.h.openEditor("schedule", null); return true;
      case "sedit": this.h.openEditor("schedule", deep(s)); return true;
      case "sdel": this.h.confirm(this.t("confirm_delete")).then((ok) => ok && this.data.ws("delete_schedule", { item_id: id })); return true;
      case "srun": this.svc("run_schedule", { schedule: id }); this.h.toast(this.t("activated")); return true;
      case "tstart": this.svc("start_timer", { scene: id, minutes: +el.dataset.m }); return true;
      case "tcancel": this.data.svc("cancel_timers"); return true;
      case "scancel": this.svc("cancel_sleep_timer", { entity_id: [el.dataset.eid] }); return true;
    }
    return false;
  }
  tick(root) { root.querySelectorAll("[data-countdown]").forEach((c) => { const left = Math.max(0, (Date.parse(c.dataset.countdown) - Date.now()) / 1000); c.textContent = fmtTime(left); }); }
  after(root) { this.tick(root); }
}

/* ----------------------------------------------------------------- editors */
function actionsToSequence(list) {
  const seq = [];
  for (const a of list || []) {
    if (a.enabled === false) continue;
    const ids = a.entity_id && a.entity_id.length ? a.entity_id : null;
    if (a.type === "service" && a.service) { const s = { action: a.service }; if (a.target && Object.keys(a.target).length) s.target = a.target; if (a.data && Object.keys(a.data).length) s.data = a.data; seq.push(s); }
    else if (a.type === "entity" && ids) seq.push({ action: "homeassistant.turn_" + (a.state === "toggle" ? "toggle" : a.state || "on"), target: { entity_id: ids } });
    else if (a.type === "entity" && false) {}
    else if (a.type === "automation" && ids) seq.push({ action: "automation.trigger", target: { entity_id: ids }, data: { skip_condition: a.skip_condition !== false } });
    else if (a.type === "script" && ids) seq.push({ action: "script.turn_on", target: { entity_id: ids } });
    else if (a.type === "scene" && ids) seq.push({ action: "scene.turn_on", target: { entity_id: ids } });
    else if (a.type === "delay") seq.push({ delay: { seconds: a.seconds || 0 } });
    else if (a.type === "raw" && Array.isArray(a.sequence)) seq.push(...a.sequence);
  }
  return seq;
}
const seqToActions = (seq) => (seq && seq.length ? [{ type: "raw", sequence: seq, enabled: true }] : []);
// "turn_toggle" is not a service: fix in conversion
const fixSeq = (seq) => seq.map((s) => (s.action === "homeassistant.turn_toggle" ? { ...s, action: "homeassistant.toggle" } : s));

const defaultSpeech = () => ({ enabled: false, when: "after", message: "", parts: [], volume: null, tts_entity: "", language: "", targets: [] });
function defaultDraft(mode, D) {
  if (mode === "scene") return { name: "", icon: "mdi:speaker-wireless", color: PALETTE[((D && D.scenes && D.scenes.length) || 0) % PALETTE.length], image: "", description: "", members: [], coordinator: "", exclusive: true, ungroup: [], stop_others: false, volumes: {}, fade_in: 0,
    source: { type: "keep", source: "", media_content_id: "", media_content_type: "music", title: "", thumbnail: "", enqueue: "", shuffle: null, repeat: null }, speech: defaultSpeech(), actions_before: [], actions_after: [], show_on_card: true };
  if (mode === "group") return { name: "", icon: "mdi:speaker-multiple", color: "", members: [], coordinator: "", exclusive: true, volumes: {} };
  return { name: "", enabled: true, action: "scene", scene_id: "", group_id: "", speech: defaultSpeech(), targets: [], trigger: { type: "time", time: "07:00", weekdays: [], date: "", yearly: false, sun_event: "sunset", offset: 0 }, once: false, condition: { entity_id: "", op: "is", state: "" } };
}

class EditorView extends View {
  constructor(host, mode, item) {
    super(host);
    this.mode = mode;
    this.draft = item ? deep(item) : null;
    this.isNew = !item || !item.id;
    this.tab = "basic"; this.ver = 0; this.islands = {}; this.preview = ""; this.picking = false; this.browser = null; this.busy = false;
    this.seq = { before: [], after: [] };
  }
  init() {
    const base = defaultDraft(this.mode, this.D);
    this.draft = Object.assign(base, this.draft || {});
    if (this.draft.speech) this.draft.speech = Object.assign(defaultSpeech(), this.draft.speech);
    if (this.mode === "scene") { this.seq.before = fixSeq(actionsToSequence(this.draft.actions_before)); this.seq.after = fixSeq(actionsToSequence(this.draft.actions_after)); }
    this.inited = true;
  }
  bump() { this.ver++; this.h._sig = null; this.h.requestRender(); }
  get tabs() {
    if (this.mode === "scene") return [["basic", "tab_basic"], ["rooms", "tab_rooms"], ["source", "tab_source"], ["speech", "tab_speech"], ["actions", "tab_actions"]];
    if (this.mode === "group") return [["basic", "tab_basic"], ["rooms", "tab_rooms"]];
    return [["basic", "tab_basic"], ["trigger", "tab_trigger"], ...(this.draft.action === "announce" ? [["speech", "tab_speech"]] : [])];
  }
  sig() { if (!this.inited && this.D) this.init(); return this.ver + (this.picking && this.browser ? "|" + this.browser.sig() : ""); }
  updateHass() { this.h._root.querySelectorAll("[data-island] > *").forEach((el) => { try { el.hass = this.hass; } catch (e) { /* ignore */ } }); }

  /* -- helpers */
  setPath(path, val) { const p = path.split("/"); let o = this.draft; for (let i = 0; i < p.length - 1; i++) { if (o[p[i]] == null) o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = val; }
  getPath(path) { return path.split("/").reduce((o, k) => (o == null ? o : o[k]), this.draft); }
  field(label, inner, cls = "") { return `<div class="fld ${cls}"><label class="lbl">${esc(label)}</label>${inner}</div>`; }
  txt(path, ph = "", type = "text", extra = "") { const v = this.getPath(path); return `<input class="txt" type="${type}" data-input="set" data-path="${esc(path)}" value="${esc(v ?? "")}" placeholder="${esc(ph)}" ${extra}>`; }
  chk(path, label, rerender = false) { return `<label class="chk"><input type="checkbox" data-change="set" data-path="${esc(path)}" data-type="bool" ${rerender ? 'data-rr="1"' : ""} ${this.getPath(path) ? "checked" : ""}><i></i><span>${esc(label)}</span></label>`; }
  isl(id, kind, value, onChange, selector, label = "") { this.islands[id] = { kind, value, onChange, selector, label }; return `<div class="isl" data-island="${esc(id)}"></div>`; }
  players() { return playerStates(this.hass, this.D); }
  sources() {
    const lead = this.draft.coordinator;
    const st = lead && this.hass.states[lead];
    let list = (st && st.attributes.source_list) || [];
    if (!list.length) { const set = new Set(); this.players().forEach((p) => (p.st.attributes.source_list || []).forEach((s) => set.add(s))); list = [...set]; }
    return list;
  }

  /* -- tabs */
  tBasic() {
    const d = this.draft, D = this.D;
    if (this.mode === "schedule") {
      return `${this.field(this.t("name"), this.txt("name"))}
        ${this.chk("enabled", this.t("enabled"))}
        ${this.field("", `<select class="txt" data-change="set" data-path="action" data-rr="1">${[["scene", "action_scene"], ["group", "action_group"], ["pause_all", "action_pause_all"], ["announce", "action_announce"]].map(([v, k]) => `<option value="${v}" ${d.action === v ? "selected" : ""}>${esc(this.t(k))}</option>`).join("")}</select>`)}
        ${d.action === "scene" ? this.field(this.t("scenes"), `<select class="txt" data-change="set" data-path="scene_id"><option value="">–</option>${(D.scenes || []).map((s) => `<option value="${esc(s.id)}" ${d.scene_id === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>`) : ""}
        ${d.action === "group" ? this.field(this.t("saved_groups"), `<select class="txt" data-change="set" data-path="group_id"><option value="">–</option>${(D.groups || []).map((s) => `<option value="${esc(s.id)}" ${d.group_id === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>`) : ""}
        ${this.chk("once", this.t("run_once"))}`;
    }
    const icons = ICONS.map((i) => `<button class="ib sm ${d.icon === i ? "on" : ""}" data-click="seticon" data-v="${i}">${icon(i)}</button>`).join("");
    const colors = PALETTE.map((c) => `<button class="sw ${d.color === c ? "on" : ""}" style="background:${c}" data-click="setcolor" data-v="${c}"></button>`).join("") + `<button class="sw none ${!d.color ? "on" : ""}" data-click="setcolor" data-v="">${icon("mdi:cancel")}</button>`;
    return `${this.field(this.t("name"), this.txt("name"))}
      ${this.field(this.t("icon"), `<div class="row wrap">${icons}</div>` + this.isl("icon", "icon", d.icon, (v) => { d.icon = v || "mdi:speaker-wireless"; }, { icon: {} }))}
      ${this.field(this.t("color"), `<div class="row wrap">${colors}</div>`)}
      ${this.mode === "scene" ? `${this.field(this.t("image"), this.txt("image", "https://…"))}${this.field(this.t("description"), this.txt("description"))}${this.chk("show_on_card", this.t("show_on_card"))}` : ""}`;
  }
  tRooms() {
    const d = this.draft, players = this.players();
    const rows = players.map((p) => {
      const inc = d.members.includes(p.entity_id), hasVol = d.volumes[p.entity_id] != null;
      return `<div class="erow ${inc ? "on" : ""}">
        <label class="chk"><input type="checkbox" data-change="member" data-eid="${esc(p.entity_id)}" ${inc ? "checked" : ""}><i></i><span><b>${esc(p.name)}</b>${p.area ? `<small> ${esc(p.area)}</small>` : ""}</span></label>
        ${inc ? `<label class="rad" title="${esc(this.t("coordinator"))}"><input type="radio" name="coord" data-change="coord" data-eid="${esc(p.entity_id)}" ${d.coordinator === p.entity_id ? "checked" : ""}><i></i></label>
        <label class="chk sm"><input type="checkbox" data-change="volon" data-eid="${esc(p.entity_id)}" ${hasVol ? "checked" : ""}><i></i><span>${esc(this.t("volume"))}</span></label>
        <div class="vrow">${sliderHtml(hasVol ? d.volumes[p.entity_id] : volOf(p), `data-input="evol" data-eid="${esc(p.entity_id)}" ${hasVol ? "" : "disabled"}`, p.name)}<span class="val">${hasVol ? d.volumes[p.entity_id] : "–"}</span></div>` : ""}</div>`;
    }).join("");
    return `<div class="row between"><span class="sub">${esc(this.t("coordinator"))}: ◉</span><button class="btn flat" data-click="fromcur">${icon("mdi:camera-outline")}${esc(this.t("from_current"))}</button></div>
      <div class="elist">${rows}</div>
      ${this.mode === "scene" ? `<div class="grid2">${this.chk("exclusive", this.t("exclusive"))}${this.chk("stop_others", this.t("stop_others"))}</div>
        ${this.field(this.t("fade_in"), this.txt("fade_in", "0", "number", 'min="0" max="600" data-type="num"'))}` : this.chk("exclusive", this.t("exclusive"))}`;
  }
  tSource() {
    const s = this.draft.source, srcs = this.sources();
    if (this.picking) {
      return `<div class="row between"><button class="btn flat" data-click="unpick">${icon("mdi:arrow-left")}${esc(this.t("back"))}</button></div>${this.browser.html()}`;
    }
    const opt = (v, k, ic) => `<label class="rbtn ${s.type === v ? "on" : ""}"><input type="radio" name="stype" data-change="stype" data-v="${v}" ${s.type === v ? "checked" : ""}>${icon(ic)}<span>${esc(this.t(k))}</span></label>`;
    let body = "";
    if (s.type === "source") body = this.field(this.t("source"), `<select class="txt" data-change="set" data-path="source/source"><option value="">–</option>${srcs.map((x) => `<option ${s.source === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`) + `<input class="txt" data-input="set" data-path="source/source" value="${esc(s.source)}" placeholder="Radio, Spotify, Line-in …">`;
    if (s.type === "media") body = `${s.media_content_id ? `<div class="chosen">${s.thumbnail ? `<img src="${esc(s.thumbnail)}" alt="">` : icon("mdi:music-circle")}<div><b>${esc(s.title || s.media_content_id)}</b><span class="sub small">${esc(s.media_content_id)}</span></div><button class="ib sm" data-click="clearmedia">${icon("mdi:close")}</button></div>` : ""}
      ${this.field(this.t("link_or_url"), `<div class="row"><input class="txt" data-input="medialink" value="${esc(s.media_content_id)}" placeholder="https://open.spotify.com/…"><button class="btn flat" data-click="usemedialink">${esc(this.t("ok"))}</button></div><span class="sub small">${esc(this.t("link_help"))}</span>`)}
      <div class="row"><button class="btn solid" data-click="pick">${icon("mdi:folder-music")}${esc(this.t("pick_from_browser"))}</button><button class="btn solid" data-click="pickradio">${icon("mdi:radio-tower")}${esc(this.t("pick_radio"))}</button></div>`;
    const tri = (path, val, opts) => `<select class="txt" data-change="set" data-path="${path}" data-type="tri">${opts.map(([v, l]) => `<option value="${v}" ${String(val ?? "") === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
    const extra = ["source", "media"].includes(s.type) ? `<div class="grid2">${this.field(this.t("shuffle"), tri("source/shuffle", s.shuffle, [["", this.t("unchanged")], ["true", this.t("on")], ["false", this.t("off")]]))}
      ${this.field(this.t("repeat"), tri("source/repeat", s.repeat, [["", this.t("unchanged")], ["off", this.t("off")], ["all", this.t("all")], ["one", this.t("one")]]))}</div>` : "";
    return `<div class="rgroup">${opt("keep", "keep", "mdi:motion-play-outline")}${opt("pause", "pause", "mdi:pause-circle-outline")}${opt("source", "sonos_source", "mdi:radio")}${opt("media", "media", "mdi:music-box-multiple")}</div>${body}${extra}`;
  }
  tSpeech() {
    const isScene = this.mode === "scene", sp = this.draft.speech, D = this.D;
    const tpath = isScene ? "speech/targets" : "targets", targets = this.getPath(tpath) || [];
    const types = ["text", "entity", "template", "time", "date", "greeting", "weather"];
    const parts = sp.parts.map((p, i) => {
      let inner = "";
      if (p.type === "text") inner = `<textarea class="txt" rows="2" data-input="part" data-i="${i}" data-f="text">${esc(p.text)}</textarea>`;
      if (p.type === "template") inner = `<textarea class="txt" rows="2" data-input="part" data-i="${i}" data-f="template" placeholder="{{ states('sensor.x') }}">${esc(p.template)}</textarea>`;
      if (p.type === "entity" || p.type === "weather") inner = this.isl(`p${i}`, "entity", p.entity_id, (v) => { p.entity_id = v || ""; }, { entity: p.type === "weather" ? { domain: "weather" } : {} });
      if (p.type === "entity") inner += `<input class="txt" data-input="part" data-i="${i}" data-f="attribute" value="${esc(p.attribute)}" placeholder="${esc(this.t("attribute"))}">` + `<label class="chk sm"><input type="checkbox" data-change="part" data-i="${i}" data-f="use_name" ${p.use_name ? "checked" : ""}><i></i><span>${esc(this.t("use_name"))}</span></label>`;
      const pre = p.type === "text" || p.type === "template" ? "" : `<div class="grid2"><input class="txt" data-input="part" data-i="${i}" data-f="prefix" value="${esc(p.prefix)}" placeholder="${esc(this.t("prefix"))}"><input class="txt" data-input="part" data-i="${i}" data-f="suffix" value="${esc(p.suffix)}" placeholder="${esc(this.t("suffix"))}"></div>`;
      return `<div class="part"><div class="phead"><b>${icon("mdi:text-short", "mini")}${esc(this.t("p_" + p.type))}</b><span><button class="ib xs" data-click="pup" data-i="${i}">${icon("mdi:arrow-up")}</button><button class="ib xs" data-click="pdown" data-i="${i}">${icon("mdi:arrow-down")}</button><button class="ib xs" data-click="pdel" data-i="${i}">${icon("mdi:close")}</button></span></div>${inner}${pre}</div>`;
    }).join("");
    const ttsList = (D.settings && D.settings.tts_entities) || [];
    return `${isScene ? this.chk("speech/enabled", this.t("speech_enable"), true) : ""}
      ${!isScene || sp.enabled ? `
        ${isScene ? this.field(this.t("speech_when"), `<select class="txt" data-change="set" data-path="speech/when"><option value="before" ${sp.when === "before" ? "selected" : ""}>${esc(this.t("before"))}</option><option value="after" ${sp.when === "after" ? "selected" : ""}>${esc(this.t("after"))}</option></select>`) : ""}
        <div class="grid2">${this.field(this.t("speech_volume"), this.txt("speech/volume", "", "number", 'min="0" max="100" data-type="num"'))}
          ${this.field(this.t("tts_engine"), `<select class="txt" data-change="set" data-path="speech/tts_entity"><option value="">–</option>${ttsList.map((e) => `<option ${sp.tts_entity === e ? "selected" : ""}>${esc(e)}</option>`).join("")}</select>`)}</div>
        ${this.field(this.t("language"), this.txt("speech/language", "sv, en …"))}
        ${this.field(this.t("speech_targets"), `<div class="chips">${this.players().map((p) => `<button class="chip sm ${targets.includes(p.entity_id) ? "on" : ""}" data-click="tgt" data-eid="${esc(p.entity_id)}">${esc(p.name)}</button>`).join("")}</div>`)}
        <div class="parts">${parts}</div>
        <div class="chips">${types.map((t) => `<button class="chip" data-click="addpart" data-t="${t}">${icon("mdi:plus", "mini")}${esc(this.t("p_" + t))}</button>`).join("")}</div>
        ${this.field(this.t("message"), `<textarea class="txt" rows="2" data-input="set" data-path="speech/message" placeholder="${esc(this.t("message_help"))}">${esc(sp.message)}</textarea>`)}
        <div class="row"><button class="btn flat" data-click="speechprev">${icon("mdi:eye-outline")}${esc(this.t("preview"))}</button><button class="btn flat" data-click="speechtest">${icon("mdi:bullhorn-outline")}${esc(this.t("test_speak"))}</button></div>
        ${this.preview ? `<div class="previewbox">${esc(this.preview)}</div>` : ""}` : ""}`;
  }
  tActions() {
    const block = (key, label) => `<div class="fld"><label class="lbl">${esc(this.t(label))}</label>${this.isl("act_" + key, "actions", this.seq[key], (v) => { this.seq[key] = Array.isArray(v) ? v : []; }, { action: {} })}</div>`;
    return `<p class="sub">${esc(this.t("actions_help"))} <button class="btn flat sm" data-click="actjson">${esc(this.t(this.actJson ? "edit_visual" : "edit_json"))}</button></p>${block("before", "actions_before")}${block("after", "actions_after")}`;
  }
  tTrigger() {
    const tr = this.draft.trigger, c = this.draft.condition;
    const sun = tr.type === "sun";
    return `<div class="rgroup"><label class="rbtn ${!sun ? "on" : ""}"><input type="radio" name="ttype" data-change="ttype" data-v="time" ${!sun ? "checked" : ""}>${icon("mdi:clock-outline")}<span>${esc(this.t("time"))}</span></label>
        <label class="rbtn ${sun ? "on" : ""}"><input type="radio" name="ttype" data-change="ttype" data-v="sun" ${sun ? "checked" : ""}>${icon("mdi:weather-sunset")}<span>${esc(this.t("sun_set"))} / ${esc(this.t("sun_rise"))}</span></label></div>
      ${sun ? `<div class="grid2">${this.field("", `<select class="txt" data-change="set" data-path="trigger/sun_event"><option value="sunrise" ${tr.sun_event === "sunrise" ? "selected" : ""}>${esc(this.t("sun_rise"))}</option><option value="sunset" ${tr.sun_event === "sunset" ? "selected" : ""}>${esc(this.t("sun_set"))}</option></select>`)}
        ${this.field(this.t("offset"), this.txt("trigger/offset", "0", "number", 'step="5" data-type="num"'))}</div>`
        : this.field(this.t("time"), this.txt("trigger/time", "", "time"))}
      ${this.field("", `<div class="chips">${this.h.days.map((d, i) => `<button class="chip sm ${tr.weekdays.includes(i) ? "on" : ""}" data-click="wd" data-d="${i}">${esc(d)}</button>`).join("")}</div>`)}
      <div class="grid2">${this.field(this.t("date"), this.txt("trigger/date", "", "date"))}<div class="fld">${this.chk("trigger/yearly", this.t("yearly"))}</div></div>
      <div class="fld"><label class="lbl">${esc(this.t("condition"))}</label>${this.isl("cond", "entity", c.entity_id, (v) => { c.entity_id = v || ""; }, { entity: {} })}
        <div class="grid2"><select class="txt" data-change="set" data-path="condition/op"><option value="is" ${c.op === "is" ? "selected" : ""}>${esc(this.t("is"))}</option><option value="is_not" ${c.op === "is_not" ? "selected" : ""}>${esc(this.t("is_not"))}</option></select>${this.txt("condition/state", this.t("cond_state"))}</div></div>`;
  }
  html() {
    if (!this.inited) this.init();
    this.islands = {};
    const titles = { scene: this.isNew ? "new_scene" : "edit", group: this.isNew ? "saved_groups" : "edit", schedule: this.isNew ? "new_schedule" : "edit" };
    const body = { basic: () => this.tBasic(), rooms: () => this.tRooms(), source: () => this.tSource(), speech: () => this.tSpeech(), actions: () => this.tActions(), trigger: () => this.tTrigger() }[this.tab]();
    const datalist = hasHaForm() ? "" : `<datalist id="ns-ents">${Object.keys(this.hass.states).map((e) => `<option value="${esc(e)}">`).join("")}</datalist>`;
    return `<div class="overlay"><div class="dlg wide" role="dialog">
      <div class="dhead"><h3>${esc(this.t(titles[this.mode]))}${this.draft.name ? ` – ${esc(this.draft.name)}` : ""}</h3><button class="ib" data-click="close">${icon("mdi:close")}</button></div>
      <div class="tabs">${this.tabs.map(([k, l]) => `<button class="tab ${this.tab === k ? "on" : ""}" data-click="tab" data-t="${k}">${esc(this.t(l))}</button>`).join("")}</div>
      <div class="dbody">${body}${datalist}</div>
      <div class="dfoot"><button class="btn flat" data-click="close">${esc(this.t("cancel"))}</button><button class="btn solid" data-click="save" ${this.busy ? "disabled" : ""}>${icon("mdi:content-save")}${esc(this.t("save"))}</button></div>
    </div></div>`;
  }
  after(root) {
    if (this.picking && this.browser) this.browser.after(root);
    root.querySelectorAll("[data-island]").forEach((c) => {
      const cfg = this.islands[c.dataset.island];
      if (!cfg) return;
      c.textContent = "";
      let el;
      if (hasHaForm() && !(cfg.kind === "actions" && this.actJson)) {
        el = document.createElement("ha-form");
        el.hass = this.hass; el.data = { value: cfg.value }; el.schema = [{ name: "value", selector: cfg.selector }]; el.computeLabel = () => cfg.label || "";
        el.addEventListener("value-changed", (ev) => { ev.stopPropagation(); cfg.onChange(ev.detail.value.value); });
      } else if (cfg.kind === "actions") {
        el = document.createElement("textarea"); el.className = "txt mono"; el.rows = 6; el.value = JSON.stringify(cfg.value || [], null, 1);
        el.placeholder = '[{"action":"light.turn_on","target":{"entity_id":"light.x"}}]';
        el.addEventListener("change", () => { try { cfg.onChange(JSON.parse(el.value || "[]")); el.classList.remove("bad"); } catch (e) { el.classList.add("bad"); } });
      } else {
        el = document.createElement("input"); el.className = "txt"; el.value = cfg.value || ""; if (cfg.kind === "entity") el.setAttribute("list", "ns-ents");
        el.addEventListener("change", () => cfg.onChange(el.value.trim()));
      }
      c.appendChild(el);
    });
  }

  /* -- events */
  handle(type, a, el, ev) {
    if (this.picking && this.browser) { if (this.browser.handle(type, a, el, ev) === true) return true; }
    const d = this.draft;
    if (type === "input" || type === "change") {
      if (a === "set") {
        let v = el.type === "checkbox" ? el.checked : el.value;
        const kind = el.dataset.type;
        if (kind === "num") v = v === "" ? null : +v;
        if (kind === "tri") v = v === "" ? null : (v === "true" ? true : v === "false" ? false : v);
        this.setPath(el.dataset.path, v);
        if (el.dataset.rr) this.bump();
        return true;
      }
      if (a === "evol") { const v = +el.value; d.volumes[el.dataset.eid] = v; el.style.setProperty("--v", v + "%"); const o = el.closest(".vrow").querySelector(".val"); if (o) o.textContent = v; return true; }
      if (a === "part") { const p = d.speech.parts[+el.dataset.i]; p[el.dataset.f] = el.type === "checkbox" ? el.checked : el.value; return true; }
      if (a === "medialink") { return true; }
    }
    if (type === "change") {
      const eid = el.dataset.eid;
      if (a === "member") {
        if (el.checked) { if (!d.members.includes(eid)) d.members.push(eid); if (!d.coordinator) d.coordinator = eid; }
        else { d.members = d.members.filter((m) => m !== eid); delete d.volumes[eid]; if (d.coordinator === eid) d.coordinator = d.members[0] || ""; }
        this.bump(); return true;
      }
      if (a === "coord") { d.coordinator = eid; this.bump(); return true; }
      if (a === "volon") { if (el.checked) d.volumes[eid] = volOf(this.players().find((p) => p.entity_id === eid)); else delete d.volumes[eid]; this.bump(); return true; }
      if (a === "stype") { d.source.type = el.dataset.v; this.bump(); return true; }
      if (a === "ttype") { d.trigger.type = el.dataset.v; this.bump(); return true; }
    }
    if (type !== "click") return false;
    switch (a) {
      case "close": this.h.close(); return true;
      case "tab": this.tab = el.dataset.t; this.bump(); return true;
      case "actjson": this.actJson = !this.actJson; this.bump(); return true;
      case "seticon": d.icon = el.dataset.v; this.bump(); return true;
      case "setcolor": d.color = el.dataset.v; this.bump(); return true;
      case "fromcur": this.fromCurrent(); return true;
      case "pick": this.startPick(); return true;
      case "pickradio": this.startPick("radio"); return true;
      case "unpick": this.picking = false; this.h.pickCallback = null; this.h.pickTarget = null; this.bump(); return true;
      case "clearmedia": Object.assign(d.source, { media_content_id: "", title: "", thumbnail: "" }); this.bump(); return true;
      case "usemedialink": { const v = (this.h.shadowRoot.querySelector('[data-input="medialink"]') || {}).value || ""; if (v.trim()) Object.assign(d.source, { media_content_id: v.trim(), media_content_type: "music", title: v.trim().replace(/^https?:\/\//, "").slice(0, 60), thumbnail: "" }); this.bump(); return true; }
      case "tgt": { const path = this.mode === "scene" ? "speech/targets" : "targets"; const list = this.getPath(path) || []; const i = list.indexOf(el.dataset.eid); i >= 0 ? list.splice(i, 1) : list.push(el.dataset.eid); this.setPath(path, list); this.bump(); return true; }
      case "addpart": d.speech.parts.push({ type: el.dataset.t, text: "", entity_id: "", attribute: "", template: "", prefix: "", suffix: "", use_name: false }); this.bump(); return true;
      case "pdel": d.speech.parts.splice(+el.dataset.i, 1); this.bump(); return true;
      case "pup": case "pdown": { const i = +el.dataset.i, j = a === "pup" ? i - 1 : i + 1, p = d.speech.parts; if (j >= 0 && j < p.length) { [p[i], p[j]] = [p[j], p[i]]; this.bump(); } return true; }
      case "wd": { const day = +el.dataset.d, w = d.trigger.weekdays, i = w.indexOf(day); i >= 0 ? w.splice(i, 1) : w.push(day); w.sort(); this.bump(); return true; }
      case "speechprev": this.data.ws("preview_speech", { speech: d.speech }).then((r) => { this.preview = r.text || "–"; this.bump(); }).catch((e) => this.h.toast(e.message, true)); return true;
      case "speechtest": this.testSpeech(); return true;
      case "save": this.save(); return true;
    }
    return false;
  }
  startPick(mode = "sonos") {
    this.browser = new BrowserView(this.h);
    this.browser.mode = mode;
    this.picking = true;
    this.h.pickTarget = this.draft.coordinator || null;
    this.h.pickCallback = (m) => {
      Object.assign(this.draft.source, { type: "media", media_content_id: m.media_content_id, media_content_type: m.media_content_type || "music", title: m.title || "", thumbnail: m.thumbnail || "" });
      this.picking = false; this.h.pickCallback = null; this.h.pickTarget = null; this.bump();
    };
    this.bump();
  }
  async fromCurrent() {
    const snap = await this.data.ws("snapshot", { entity_ids: this.draft.members.length ? this.draft.members : undefined, name: this.draft.name });
    if (!snap.members.length) { this.h.toast(this.t("none_selected"), true); return; }
    Object.assign(this.draft, { members: snap.members, coordinator: snap.coordinator, volumes: snap.volumes });
    if (this.mode === "scene" && snap.source && snap.source.type !== "keep") this.draft.source = { ...this.draft.source, ...snap.source };
    this.bump();
  }
  async testSpeech() {
    const sp = this.draft.speech;
    const tg = (this.mode === "scene" ? sp.targets : this.draft.targets) || [];
    const ids = tg.length ? tg : this.draft.members && this.draft.members.length ? this.draft.members : this.players().slice(0, 1).map((p) => p.entity_id);
    const data = { entity_id: ids, parts: sp.parts, message: sp.message || undefined };
    if (sp.volume != null && sp.volume !== "") data.volume = +sp.volume;
    if (sp.tts_entity) data.tts_entity = sp.tts_entity;
    if (sp.language) data.language = sp.language;
    this.h.toast(this.t("speaking"));
    try { await this.hass.callService(DOMAIN, "announce", data); } catch (e) { this.h.toast((e && e.message) || this.t("error"), true); }
  }
  async save() {
    const d = this.draft;
    if (!String(d.name || "").trim()) { this.h.toast(this.t("name"), true); this.tab = "basic"; this.bump(); return; }
    if (this.mode === "group" && !d.members.length) { this.h.toast(this.t("none_selected"), true); this.tab = "rooms"; this.bump(); return; }
    if (this.mode === "scene") { d.actions_before = seqToActions(this.seq.before); d.actions_after = seqToActions(this.seq.after); if (d.speech.volume === "") d.speech.volume = null; }
    if (this.mode === "schedule" && d.action === "scene" && !d.scene_id) { this.h.toast(this.t("scenes"), true); return; }
    this.busy = true;
    try {
      const res = await this.data.ws(`save_${this.mode}`, { [this.mode]: d });
      if (res && res.warning) this.h.toast(`${this.t("warn_actions")}: ${res.warning}`, true);
      this.h.close();
    } catch (e) { this.busy = false; this.h.toast((e && e.message) || this.t("error"), true); }
  }
}

class NavetEditor extends NavetHost {
  constructor() { super(); const st = document.createElement("style"); st.textContent = EDITOR_CSS; this.shadowRoot.appendChild(st); this.addEventListener("keydown", (e) => { if (e.key === "Escape") this.close(); });
    // The editor lives in document.body, outside <home-assistant>, so dialogs that HA's own
    // selectors open (e.g. "add action") never reach HA's dialog manager. Forward them.
    this.addEventListener("show-dialog", (e) => {
      const ha = document.querySelector("home-assistant");
      if (!ha) return;
      e.stopPropagation();
      ha.dispatchEvent(new CustomEvent("show-dialog", { detail: e.detail, bubbles: true, composed: true }));
    });
  }
  start(mode, item) { this.view = new EditorView(this, mode, item); this._sig = null; this.requestRender(); }
  views() { return this.view ? [this.view] : []; }
  hostSig() { return ""; }
  template() { return this.view.html(); }
  set hass(h) { this._hass = h; this._attach(); if (this.view && this.view.inited) this.view.updateHass(); this.requestRender(); }
  get hass() { return this._hass; }
  close() { this.remove(); }
}

/* -------------------------------------------------------------------- cards */
const cardBase = (name, title, desc) => ({ name, title, desc });

class NavetSonosPlayerCard extends NavetHost {
  build() { this._views = [new PlayerView(this)]; }
  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  static getConfigElement() { return document.createElement("navet-sonos-card-editor"); }
  static getStubConfig() { return {}; }
}
class NavetSonosRoomsCard extends NavetHost {
  build() { this._views = [new RoomsView(this)]; }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  static getConfigElement() { return document.createElement("navet-sonos-card-editor"); }
  static getStubConfig() { return {}; }
}
class NavetSonosScenesCard extends NavetHost {
  build() { this._views = [new ScenesView(this)]; }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 4 }; }
  static getConfigElement() { return document.createElement("navet-sonos-card-editor"); }
  static getStubConfig() { return {}; }
}
class NavetSonosBrowserCard extends NavetHost {
  build() { this._views = [new BrowserView(this)]; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  static getConfigElement() { return document.createElement("navet-sonos-card-editor"); }
  static getStubConfig() { return {}; }
}
class NavetSonosScheduleCard extends NavetHost {
  build() { this._views = [new ScheduleView(this)]; }
  getCardSize() { return 5; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  static getConfigElement() { return document.createElement("navet-sonos-card-editor"); }
  static getStubConfig() { return {}; }
}

const TAB_DEFS = { overview: ["mdi:view-dashboard-outline", "overview"], scenes: ["mdi:palette-swatch-variant", "scenes"], rooms: ["mdi:speaker-multiple", "rooms"], now: ["mdi:music-circle-outline", "now"], browse: ["mdi:folder-music-outline", "browse"], schedule: ["mdi:calendar-clock", "schedule"] };

class NavetSonosCard extends NavetHost {
  get isMain() { return true; }
  get defaults() { return { tabs: ["scenes", "rooms", "now", "browse", "schedule"], layout: "tabs" }; }
  build() {
    this.v = this.v || { now: new PlayerView(this), rooms: new RoomsView(this), scenes: new ScenesView(this), browse: new BrowserView(this), schedule: new ScheduleView(this) };
    const tabs = this._config.tabs;
    if (!this._tab || !tabs.includes(this._tab)) this._tab = this._config.default_tab && tabs.includes(this._config.default_tab) ? this._config.default_tab : tabs[0];
  }
  goto(tab) {
    if (!this._config.tabs.includes(tab)) { if (tab === "now" && this._config.tabs.includes("overview")) tab = "overview"; else return; }
    this._tab = tab; this._sig = null; this.requestRender();
  }
  views() {
    const v = this.v;
    if (!v) return [];
    if (this._tab === "overview") return [v.scenes, v.now, v.rooms];
    return [v[this._tab]].filter(Boolean);
  }
  hostSig() { return super.hostSig() + this._tab; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  static getConfigElement() { return document.createElement("navet-sonos-card-editor"); }
  static getStubConfig() { return { tabs: ["scenes", "rooms", "now", "browse", "schedule"] }; }
  template() {
    const cfg = this._config, tabs = cfg.tabs;
    const bar = tabs.length > 1 ? `<div class="mtabs">${tabs.map((k) => `<button class="mtab ${this._tab === k ? "on" : ""}" data-click="mtab" data-t="${k}">${icon(TAB_DEFS[k][0])}<span>${esc(this.t(TAB_DEFS[k][1]))}</span></button>`).join("")}</div>` : "";
    const head = cfg.title || bar ? `<div class="mhead">${cfg.title ? `<h1>${esc(cfg.title)}</h1>` : ""}${bar}</div>` : "";
    let content;
    if (this._tab === "overview") content = `<div class="ov"><div class="ov-l">${this.v.scenes.html()}${this.v.rooms.html()}</div><div class="ov-r">${this.v.now.html()}</div></div>`;
    else content = this.views().map((v) => v.html()).join("");
    return `<div class="mcard">${head}<div class="mbody">${content}</div></div>`;
  }
  handleHost(type, a, el) {
    if (type === "click" && a === "mtab") { this.goto(el.dataset.t); return true; }
    return false;
  }
}

/* -------------------------------------------------------------------- panel */
class NavetSonosPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;background:var(--primary-background-color);min-height:100vh;color:var(--primary-text-color)}
      .bar{display:flex;align-items:center;gap:8px;height:56px;padding:0 12px;background:var(--app-header-background-color,var(--primary-color));color:var(--app-header-text-color,#fff);position:sticky;top:0;z-index:5;box-shadow:0 1px 4px rgba(0,0,0,.25)}
      .bar h1{font-size:20px;font-weight:500;margin:0;flex:1}
      .page{max-width:1500px;margin:0 auto;padding:16px}
      @media(max-width:600px){.page{padding:8px}}
    </style><div class="bar"><ha-menu-button></ha-menu-button><h1>Sonos</h1></div><div class="page"></div>`;
    this._card = document.createElement("navet-sonos-card");
    this._card.setConfig({ tabs: ["overview", "scenes", "rooms", "now", "browse", "schedule"], default_tab: "overview", layout: "wide" });
    this.shadowRoot.querySelector(".page").appendChild(this._card);
  }
  set hass(h) { this._hass = h; this._card.hass = h; const m = this.shadowRoot.querySelector("ha-menu-button"); if (m) { m.hass = h; m.narrow = this._narrow; } }
  set narrow(n) { this._narrow = n; const m = this.shadowRoot.querySelector("ha-menu-button"); if (m) m.narrow = n; }
  set panel(p) { this._panel = p; const t = this.shadowRoot.querySelector("h1"); if (p && p.title) t.textContent = p.title; }
  set route(r) {}
}

/* ------------------------------------------------------------- card editor */
const EDITOR_SCHEMAS = {
  "navet-sonos-card": (c, D) => [
    { name: "title", selector: { text: {} } },
    { name: "tabs", selector: { select: { multiple: true, mode: "list", options: Object.entries(TAB_DEFS).map(([k, v]) => ({ value: k, label: I18N.sv[v[1]] + " / " + I18N.en[v[1]] })) } } },
    { name: "default_tab", selector: { select: { options: Object.keys(TAB_DEFS) } } },
    { name: "show_edit", selector: { boolean: {} } }, { name: "accent", selector: { text: {} } }, { name: "language", selector: { select: { options: LANG_OPTIONS } } }],
  "navet-sonos-player-card": () => [{ name: "entity", selector: { entity: { domain: "media_player", integration: "sonos" } } }, { name: "accent", selector: { text: {} } }, { name: "language", selector: { select: { options: LANG_OPTIONS } } }],
  "navet-sonos-rooms-card": () => [{ name: "title", selector: { text: {} } }, { name: "show_saved", selector: { boolean: {} } }, { name: "show_edit", selector: { boolean: {} } }, { name: "accent", selector: { text: {} } }, { name: "language", selector: { select: { options: LANG_OPTIONS } } }],
  "navet-sonos-scenes-card": (c, D) => [{ name: "title", selector: { text: {} } }, { name: "style", selector: { select: { options: ["tiles", "compact", "list"] } } }, { name: "columns", selector: { number: { min: 1, max: 8, mode: "box" } } },
    { name: "scenes", selector: { select: { multiple: true, options: ((D && D.scenes) || []).map((s) => ({ value: s.id, label: s.name })) } } }, { name: "show_edit", selector: { boolean: {} } }, { name: "accent", selector: { text: {} } }, { name: "language", selector: { select: { options: LANG_OPTIONS } } }],
  "navet-sonos-browser-card": () => [{ name: "title", selector: { text: {} } }, { name: "accent", selector: { text: {} } }],
  "navet-sonos-schedule-card": () => [{ name: "title", selector: { text: {} } }, { name: "accent", selector: { text: {} } }],
};
class NavetSonosCardEditor extends HTMLElement {
  setConfig(c) { this._config = c; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._render(); }
  _render() {
    if (!this._config) return;
    const type = String(this._config.type || "").replace("custom:", "");
    const D = this._hass ? (NavetData.get(this._hass).data) : null;
    const fn = EDITOR_SCHEMAS[type] || EDITOR_SCHEMAS["navet-sonos-card"];
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => { ev.stopPropagation(); this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: { ...ev.detail.value, type: this._config.type } }, bubbles: true, composed: true })); });
      this.appendChild(this._form);
    }
    const lang = normLang(this._hass && ((this._hass.locale && this._hass.locale.language) || this._hass.language));
    this._form.hass = this._hass;
    this._form.schema = fn(this._config, D);
    this._form.data = this._config;
    this._form.computeLabel = (s) => I18N[lang]["config_" + s.name] || I18N[lang][s.name] || s.name;
  }
}

/* ------------------------------------------------------------ registration */
const ELEMENTS = [
  ["navet-sonos-card", NavetSonosCard, "Navet Sonos", "All-in-one Sonos dashboard: scenes, rooms, player, browser and schedules."],
  ["navet-sonos-player-card", NavetSonosPlayerCard, "Navet Sonos – Spelare", "Now playing with group and per-room volume."],
  ["navet-sonos-rooms-card", NavetSonosRoomsCard, "Navet Sonos – Rum & grupper", "Group and ungroup speakers with one tap."],
  ["navet-sonos-scenes-card", NavetSonosScenesCard, "Navet Sonos – Scenarier", "One-tap Sonos scenarios as tiles."],
  ["navet-sonos-browser-card", NavetSonosBrowserCard, "Navet Sonos – Bläddra", "Browse favorites, playlists and play links."],
  ["navet-sonos-schedule-card", NavetSonosScheduleCard, "Navet Sonos – Schema", "Schedules, quick timers and sleep timers."],
];
for (const [tag, cls] of ELEMENTS) if (!customElements.get(tag)) customElements.define(tag, cls);
if (!customElements.get("navet-sonos-editor")) customElements.define("navet-sonos-editor", NavetEditor);
if (!customElements.get("navet-sonos-panel")) customElements.define("navet-sonos-panel", NavetSonosPanel);
if (!customElements.get("navet-sonos-card-editor")) customElements.define("navet-sonos-card-editor", NavetSonosCardEditor);
window.customCards = window.customCards || [];
for (const [tag, , name, description] of ELEMENTS) if (!window.customCards.some((c) => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: false, documentationURL: "https://github.com/mickego/navet-sonos" });
console.info(`%c NAVET SONOS %c v${VERSION} `, "background:#3b9cff;color:#fff;border-radius:4px 0 0 4px;padding:2px 6px", "background:#222;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px");

/* --------------------------------------------------------------------- CSS */
const CSS = `
:host{display:block;--ns-accent:var(--primary-color,#03a9f4);--ns-card:var(--ha-card-background,var(--card-background-color,#1e1e1e));--ns-text:var(--primary-text-color,#e6e6e6);--ns-sub:var(--secondary-text-color,#9aa0a6);
--ns-line:var(--divider-color,rgba(127,127,127,.28));--ns-fill:rgba(127,127,127,.13);--ns-fill2:rgba(127,127,127,.24);--ns-r:var(--ha-card-border-radius,18px);color:var(--ns-text);font-family:var(--ha-font-family-body,var(--paper-font-body1_-_font-family,Roboto,sans-serif));-webkit-tap-highlight-color:transparent}
*{box-sizing:border-box}
ha-icon{--mdc-icon-size:22px;display:inline-flex;flex:none}
ha-icon.mini{--mdc-icon-size:15px}ha-icon.big{--mdc-icon-size:54px;opacity:.5}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0}
button:disabled{opacity:.35;cursor:default}
input,select,textarea{font:inherit;color:inherit}
.card{background:var(--ns-card);border-radius:var(--ns-r);border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--ns-line));box-shadow:var(--ha-card-box-shadow,none);overflow:hidden;position:relative}
.pad{padding:16px}.center{text-align:center}.sub{color:var(--ns-sub);font-size:13px}.small{font-size:11.5px}.bad{color:var(--error-color,#e45)}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.hdr h2{display:flex;align-items:center;gap:10px;margin:0;font-size:19px;font-weight:600;letter-spacing:.2px}.hdr h2 ha-icon{color:var(--ns-accent)}
.acts{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:19px;font-weight:500;font-size:14px;transition:.15s;white-space:nowrap}
.btn ha-icon{--mdc-icon-size:19px}.btn.sm{height:30px;padding:0 12px;font-size:13px}
.btn.flat{background:var(--ns-fill)}.btn.flat:hover{background:var(--ns-fill2)}
.btn.solid{background:var(--ns-accent);color:var(--text-primary-color,#fff)}.btn.solid:hover{filter:brightness(1.1)}
.ib{width:42px;height:42px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none;transition:.15s;background:var(--ns-fill)}
.ib:hover{background:var(--ns-fill2)}.ib.sm{width:34px;height:34px}.ib.sm ha-icon{--mdc-icon-size:19px}.ib.xs{width:28px;height:28px}.ib.xs ha-icon{--mdc-icon-size:16px}
.ib.on{background:var(--ns-accent);color:var(--text-primary-color,#fff)}
.ib.big-btn{width:62px;height:62px;background:var(--ns-accent);color:var(--text-primary-color,#fff);box-shadow:0 6px 18px rgba(0,0,0,.3)}.ib.big-btn ha-icon{--mdc-icon-size:34px}
.chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.chips.scroll{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.chips.scroll::-webkit-scrollbar{display:none}
.chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:17px;background:var(--ns-fill);font-size:13.5px;white-space:nowrap;transition:.15s;border:1px solid transparent}
.chip:hover{background:var(--ns-fill2)}.chip.sm{height:28px;padding:0 10px;font-size:12.5px}.chip small{opacity:.6}
.chip.on{background:var(--ns-accent);color:var(--text-primary-color,#fff)}.chip.add{border:1px dashed var(--ns-line);background:none}
.chip[style*="--c"]{border-color:var(--c)}
.chipwrap{display:inline-flex;align-items:center;gap:2px}
.pill{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:12px;background:var(--ns-fill);font-size:12px}
.sect{margin:6px 0 14px;display:flex;flex-direction:column;gap:8px}
.lbl{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.6px;color:var(--ns-sub);display:flex;align-items:center;gap:6px}
.row{display:flex;gap:8px;align-items:center}.row.wrap{flex-wrap:wrap}.row.between{justify-content:space-between}.row.end{justify-content:flex-end}
.txt{width:100%;min-height:38px;padding:8px 12px;border-radius:12px;border:1px solid var(--ns-line);background:var(--ns-fill);outline:none;transition:.15s}
.txt:focus{border-color:var(--ns-accent);background:transparent}textarea.txt{resize:vertical;line-height:1.4}.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px}.txt.bad{border-color:var(--error-color,#e45)}
select.txt{appearance:auto}.modes{margin:8px 0}.ritem .bthumb{background-size:contain;background-repeat:no-repeat;background-position:center;background-color:var(--ns-fill)}.ritem .btitle{display:flex;flex-direction:column;min-width:0}.ritem .btitle b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.radio .chips{margin:10px 0}select option,select optgroup{background-color:var(--card-background-color,#1e1e1e);color:var(--primary-text-color,#e6e6e6)}select option:checked{background-color:var(--ns-accent);color:var(--text-primary-color,#fff)}
.sel{display:inline-flex;align-items:center;gap:6px;background:var(--ns-fill);border-radius:19px;padding:0 6px 0 12px;height:38px}
.sel select{background:transparent;border:0;outline:none;height:36px;max-width:220px;color:inherit}
/* sliders */
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:30px;background:transparent;margin:0;cursor:pointer;--v:50%;touch-action:pan-y}
input[type=range]::-webkit-slider-runnable-track{height:10px;border-radius:6px;background:linear-gradient(to right,var(--ns-accent) var(--v),var(--ns-fill2) var(--v))}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-6px;border-radius:50%;background:#fff;border:0;box-shadow:0 1px 6px rgba(0,0,0,.45)}
input[type=range]::-moz-range-track{height:10px;border-radius:6px;background:var(--ns-fill2)}input[type=range]::-moz-range-progress{height:10px;border-radius:6px;background:var(--ns-accent)}
input[type=range]::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.45)}
input[type=range]:disabled{opacity:.35}
.vrow{display:flex;align-items:center;gap:8px}.vrow .vname{min-width:76px;max-width:130px;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vrow .val{min-width:26px;text-align:right;font-size:13px;color:var(--ns-sub);font-variant-numeric:tabular-nums}.vrow.main .vname{font-weight:600}
/* switch / checkbox */
.switch{position:relative;display:inline-block;width:46px;height:26px;flex:none}.switch input{opacity:0;width:0;height:0}
.switch i{position:absolute;inset:0;background:var(--ns-fill2);border-radius:13px;transition:.2s}.switch i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.4)}
.switch input:checked+i{background:var(--ns-accent)}.switch input:checked+i::after{transform:translateX(20px)}
.chk{display:inline-flex;align-items:center;gap:9px;cursor:pointer;font-size:14px}.chk input{display:none}.chk i{width:20px;height:20px;border-radius:6px;border:2px solid var(--ns-sub);flex:none;position:relative;transition:.15s}
.chk input:checked+i{background:var(--ns-accent);border-color:var(--ns-accent)}.chk input:checked+i::after{content:"";position:absolute;left:5px;top:1px;width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.chk.sm{font-size:12.5px}.chk small{color:var(--ns-sub)}
.rad{display:inline-flex}.rad input{display:none}.rad i{width:20px;height:20px;border-radius:50%;border:2px solid var(--ns-sub);position:relative}.rad input:checked+i{border-color:var(--ns-accent)}.rad input:checked+i::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--ns-accent)}
.rgroup{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px}
.rbtn{display:flex;align-items:center;gap:8px;padding:11px 12px;border-radius:14px;background:var(--ns-fill);cursor:pointer;font-size:13.5px;border:1px solid transparent}.rbtn input{display:none}.rbtn.on{border-color:var(--ns-accent);background:color-mix(in srgb,var(--ns-accent) 18%,transparent)}
/* equalizer */
.eq{display:inline-flex;align-items:flex-end;gap:2px;height:14px}.eq i{width:3px;background:currentColor;border-radius:2px;animation:nseq 1s infinite ease-in-out}.eq i:nth-child(2){animation-delay:.25s}.eq i:nth-child(3){animation-delay:.5s}
@keyframes nseq{0%,100%{height:3px}50%{height:14px}}
/* now playing */
.np{padding:0;min-height:330px}.np-bg{position:absolute;inset:-30px;background:var(--art,none) center/cover no-repeat;filter:blur(38px) saturate(1.4);opacity:.5;transform:scale(1.2)}
.np-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent,var(--ns-card) 92%)}
.np-in{position:relative;padding:16px;display:flex;flex-direction:column;gap:12px}
.np-main{display:flex;gap:16px;align-items:center}
.art{width:132px;height:132px;flex:none;border-radius:16px;background:var(--ns-fill2);overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.35)}.art img{width:100%;height:100%;object-fit:cover}
.meta{min-width:0;display:flex;flex-direction:column;gap:5px}.meta .title{font-size:21px;font-weight:700;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.meta .sub{font-size:14px}
.prog{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--ns-sub);font-variant-numeric:tabular-nums}.prog.none{display:none}.prog .bar{flex:1;height:5px;border-radius:3px;background:var(--ns-fill2);overflow:hidden}.prog .bar i{display:block;height:100%;width:0;background:var(--ns-accent);transition:width 1s linear}
.ctl{display:flex;align-items:center;justify-content:center;gap:12px}
.members{display:flex;flex-direction:column;gap:2px}.np-extra{display:flex;gap:8px;flex-wrap:wrap}
.say{display:flex;gap:8px}.say .txt{border-radius:19px}
.is-playing.np .art{animation:nsglow 4s ease-in-out infinite}@keyframes nsglow{50%{box-shadow:0 10px 38px color-mix(in srgb,var(--ns-accent) 55%,transparent)}}
/* rooms */
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px}
.gcard{background:var(--ns-fill);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;border:1px solid transparent;transition:.2s}.gcard.is-playing{border-color:color-mix(in srgb,var(--ns-accent) 55%,transparent);background:color-mix(in srgb,var(--ns-accent) 9%,var(--ns-fill))}
.ghead{display:flex;align-items:center;gap:10px}.gart{width:52px;height:52px;border-radius:12px;background:var(--ns-fill2) center/cover;flex:none;display:flex;align-items:center;justify-content:center;position:relative;color:var(--ns-sub)}
.gart .eq{position:absolute;left:5px;bottom:5px;color:#fff;filter:drop-shadow(0 0 3px #000)}
.gtitle{flex:1;min-width:0;display:flex;flex-direction:column;cursor:pointer}.gtitle b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gtitle .sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.addrow{display:flex;flex-direction:column;gap:5px;margin-top:4px;padding-top:8px;border-top:1px dashed var(--ns-line)}
/* scenes */
.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.tile{position:relative;overflow:hidden;min-height:112px;border-radius:20px;padding:14px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;cursor:pointer;background:var(--ns-fill);transition:transform .15s,box-shadow .2s;user-select:none;isolation:isolate}
.tile[style*="--c"]{color:#fff;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 92%,#fff 8%),color-mix(in srgb,var(--c) 55%,#000))}
.tile:hover{transform:translateY(-2px)}.tile:active{transform:scale(.97)}
.tile .tbg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:-1}.tile .tbg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.7))}
.tile:has(.tbg){color:#fff}
.ticon{position:absolute;top:12px;left:14px}.ticon ha-icon{--mdc-icon-size:30px}.tile:not([style*="--c"]) .ticon{color:var(--ns-accent)}
.tname{font-weight:650;font-size:16px;line-height:1.2}.tsub{font-size:12px;opacity:.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tile.active{box-shadow:0 0 0 2px var(--c,var(--ns-accent)),0 8px 26px color-mix(in srgb,var(--c,var(--ns-accent)) 45%,transparent)}
.tile .eq{position:absolute;top:14px;right:44px;color:#fff}.tile.add{background:none;border:2px dashed var(--ns-line);align-items:center;justify-content:center;text-align:center;color:var(--ns-sub)}.tile.add .ticon{position:static}
.tile .tmr{position:absolute;top:8px;right:8px;background:rgba(0,0,0,.22);color:inherit;opacity:0;transition:.2s}.tile:hover .tmr,.tile:focus-within .tmr{opacity:1}
@media(hover:none){.tile .tmr{opacity:.8}}
.tile .tedit{position:absolute;top:8px;right:6px;left:6px;display:flex;justify-content:center;gap:3px;flex-wrap:nowrap}.tile .tedit .ib{background:rgba(0,0,0,.35);color:#fff;width:26px;height:26px}.tile.editing .ticon,.tile.editing .eq,.tile.editing .tm{display:none}.tile.editing{padding-top:40px}
.tile.editing{cursor:default}.tile.editing:hover{transform:none}.tile .tm{position:absolute;top:12px;right:46px;background:rgba(0,0,0,.35);color:#fff}
.tile.pulse{animation:nspulse .7s ease}@keyframes nspulse{30%{transform:scale(.94);filter:brightness(1.35)}100%{transform:none}}
.scenes.compact .tile{min-height:76px;border-radius:16px;padding:10px 12px 10px 48px;justify-content:center}.scenes.compact .ticon{top:50%;transform:translateY(-50%);left:12px}.scenes.compact .tsub{display:none}.scenes.compact .tgrid{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}
.scenes.list .tgrid{grid-template-columns:1fr}.scenes.list .tile{min-height:60px;flex-direction:row;align-items:center;justify-content:flex-start;padding:10px 14px 10px 56px;gap:12px}.scenes.list .ticon{top:50%;transform:translateY(-50%)}.scenes.list .tsub{margin-left:auto;margin-right:40px}.scenes.list .tm{position:static;margin-left:8px}.scenes.list .eq{top:50%;transform:translateY(-50%);right:50px}.scenes.list .tmr{top:50%;transform:translateY(-50%)}
/* browser */
.linkbox{display:flex;gap:8px;margin-bottom:10px}.linkbox .txt{border-radius:19px}.crumbs{display:flex;flex-wrap:wrap;gap:2px;align-items:center;margin:4px 0 8px;font-size:13px}.crumb{padding:4px 8px;border-radius:8px;color:var(--ns-sub)}.crumb.last{color:var(--ns-text);font-weight:600}.crumb:hover{background:var(--ns-fill)}.sep{color:var(--ns-sub)}
.blist{display:flex;flex-direction:column;gap:2px;margin-top:8px;max-height:60vh;overflow:auto}
.bitem{display:flex;align-items:center;gap:12px;padding:6px 8px;border-radius:12px}.bitem:hover{background:var(--ns-fill)}
.bthumb{width:48px;height:48px;border-radius:10px;background:var(--ns-fill2) center/cover;flex:none;display:flex;align-items:center;justify-content:center;color:var(--ns-sub)}.bthumb.dir,.btitle[data-click]{cursor:pointer}
.btitle{flex:1;min-width:0;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bacts{display:flex;gap:4px}
.blist.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;flex-direction:unset}
.bitem.g{flex-direction:column;align-items:stretch;gap:6px;padding:6px;text-align:center}.bitem.g .bthumb{width:100%;height:auto;aspect-ratio:1;border-radius:12px}.bitem.g .btitle{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.bitem.g .bacts{justify-content:center}
/* schedules */
.srow{display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid var(--ns-line);flex-wrap:wrap}.srow.off .sinfo{opacity:.55}.sinfo{display:flex;flex-direction:column;flex:1;min-width:160px}.snext{font-size:12px}.sacts{display:flex;gap:2px}
.trow{display:flex;align-items:center;gap:10px;padding:4px 0;font-size:14px}.trow span[data-countdown]{font-variant-numeric:tabular-nums;color:var(--ns-accent);margin-left:auto}
/* main card */
.mcard{display:flex;flex-direction:column;gap:12px}.mhead{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.mhead h1{margin:0;font-size:24px;font-weight:700}
.mtabs{display:flex;gap:4px;background:var(--ns-fill);padding:4px;border-radius:26px;overflow-x:auto;scrollbar-width:none;max-width:100%}.mtab{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:20px;font-size:14px;font-weight:500;white-space:nowrap;color:var(--ns-sub);transition:.2s}.mtab.on{background:var(--ns-accent);color:var(--text-primary-color,#fff);box-shadow:0 3px 10px rgba(0,0,0,.25)}
@media(max-width:560px){.mtab span{display:none}.mtab{padding:0 14px}.mtab.on span{display:inline}}
.mbody{display:flex;flex-direction:column;gap:12px}.ov{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:12px;align-items:start}.ov-l{display:flex;flex-direction:column;gap:12px}.ov-r{position:sticky;top:72px}
@media(max-width:1000px){.ov{grid-template-columns:1fr}.ov-r{position:static;order:-1}}
.toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,30px);background:#222d;color:#fff;padding:10px 18px;border-radius:22px;font-size:14px;opacity:0;pointer-events:none;transition:.25s;z-index:99;backdrop-filter:blur(8px);max-width:90vw}
.toast.show{opacity:1;transform:translate(-50%,0)}.toast.bad{background:#b3261eee}
@media(max-width:480px){.np-main{flex-direction:column;align-items:flex-start}.art{width:100%;height:auto;aspect-ratio:1;max-height:300px}.vrow .vname{min-width:60px;max-width:90px}}
`;
const EDITOR_CSS = `
select option,select optgroup{background-color:var(--card-background-color,#1e1e1e);color:var(--primary-text-color,#e6e6e6)}select option:checked{background-color:var(--ns-accent);color:var(--text-primary-color,#fff)}
div.overlay.overlay{z-index:100}
.overlay{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}
.dlg{background:var(--ns-card);color:var(--ns-text);border-radius:22px;padding:20px;width:min(420px,100%);display:flex;flex-direction:column;gap:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);max-height:94vh}
.dlg.wide{width:min(780px,100%);padding:0;gap:0;overflow:hidden}.dlg h3{margin:0;font-size:19px}.dlg p{margin:0}
.dhead,.dfoot{flex:none}.dhead{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--ns-line)}
.tabs{display:flex;flex:none;gap:4px;padding:8px 14px;overflow-x:auto;border-bottom:1px solid var(--ns-line)}.tab{flex:none}.tab{padding:8px 14px;border-radius:18px;font-size:14px;white-space:nowrap;color:var(--ns-sub)}.tab.on{background:var(--ns-accent);color:var(--text-primary-color,#fff)}
.dbody{padding:16px 18px;overflow:auto;display:flex;flex-direction:column;gap:14px;flex:1;min-height:260px}.dfoot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--ns-line)}
.fld{display:flex;flex-direction:column;gap:6px}.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.grid2{grid-template-columns:1fr}}
.sw{width:30px;height:30px;border-radius:50%;border:2px solid transparent;display:inline-flex;align-items:center;justify-content:center}.sw.on{border-color:var(--ns-text);box-shadow:0 0 0 2px var(--ns-card) inset}.sw.none{background:var(--ns-fill)}
.elist{display:flex;flex-direction:column;gap:6px}.erow{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;background:var(--ns-fill);flex-wrap:wrap}.erow.on{background:color-mix(in srgb,var(--ns-accent) 12%,var(--ns-fill))}.erow .chk{min-width:170px}.erow .vrow{flex:1;min-width:150px}
.part{background:var(--ns-fill);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}.phead{display:flex;justify-content:space-between;align-items:center}.phead b{display:flex;align-items:center;gap:6px;font-size:13px}.parts{display:flex;flex-direction:column;gap:8px}
.previewbox{background:var(--ns-fill);border-left:3px solid var(--ns-accent);padding:10px 12px;border-radius:8px;font-style:italic}
.chosen{display:flex;align-items:center;gap:12px;padding:8px;border-radius:14px;background:var(--ns-fill)}.chosen img{width:48px;height:48px;border-radius:10px;object-fit:cover}.chosen div{flex:1;min-width:0;display:flex;flex-direction:column}.chosen b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.chosen .sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.isl ha-form{display:block}.dlg .browser{padding:0;border:0;background:none}.dlg .blist{max-height:46vh}
`;
})();
