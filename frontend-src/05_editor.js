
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
