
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
