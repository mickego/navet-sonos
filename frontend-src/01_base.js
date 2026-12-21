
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
