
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
