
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
