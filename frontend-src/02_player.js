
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
