// UI: reads the form, calls Planner, renders results.
(function () {
  "use strict";

  const catalog = window.CATALOG;
  const P = window.Planner;
  const STORAGE_KEY = "course-compass-v2";
  const DAY_NAMES = { M: "Mon", T: "Tue", W: "Wed", R: "Thu", F: "Fri" };

  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null && c !== false) node.append(c);
    return node;
  };

  // Completed-course choices live here, independent of which checkboxes are on screen.
  const completed = new Set();

  // ---------- Setup ----------

  $("catalogName").textContent = catalog.school;
  for (const [key, m] of Object.entries(catalog.majors)) $("major").append(el("option", { value: key, text: m.name }));
  for (const [key, c] of Object.entries(catalog.concentrations)) $("conc").append(el("option", { value: key, text: c.name }));

  const timeOptions = [];
  for (let h = 7; h <= 22; h++) timeOptions.push(h * 60);
  for (const t of timeOptions) {
    $("earliest").append(el("option", { value: t, text: P.formatTime(t) }));
    $("latest").append(el("option", { value: t, text: P.formatTime(t) }));
  }
  for (const d of P.DAY_ORDER) {
    $("daysOff").append(el("label", { class: "day-toggle" }, el("input", { type: "checkbox", value: d }), el("span", { text: DAY_NAMES[d] })));
  }

  for (const slot of catalog.core) {
    $("coreList").append(el("label", { class: "core-check", "data-id": slot.id },
      el("input", { type: "checkbox", value: slot.id, onchange: updateStanding }),
      el("span", { text: slot.name }),
      el("span", { class: "core-auto", hidden: true })));
  }

  function program() {
    return { major: $("major").value, conc: $("conc").value };
  }

  function onProgramChange() {
    $("concField").hidden = !catalog.majors[$("major").value].needsConcentration;
    renderCourseList();
    updateStanding();
  }
  $("major").addEventListener("change", onProgramChange);
  $("conc").addEventListener("change", onProgramChange);

  // Checklist of every course in the student's requirements, grouped as the catalog groups them.
  function renderCourseList() {
    const groups = P.requirementsFor(catalog, program());
    const list = $("courseList");
    list.innerHTML = "";
    let section = null;
    for (const g of groups) {
      if (g.section !== section) {
        section = g.section;
        list.append(el("h3", { class: "list-section", text: section }));
      }
      const label = g.choose ? `${g.name} (choose ${g.choose})` : g.name;
      const items = g.courses.map((code) => courseCheck(code));
      if (g.choose && g.courses.length > 12) {
        list.append(el("details", { class: "course-group big" },
          el("summary", { text: `${label}: ${g.courses.length} options` }), items));
      } else {
        list.append(el("div", { class: "course-group" }, el("h4", { text: label }), items));
      }
    }
    applySearch();
    updateCount();
  }

  function courseCheck(code) {
    const c = catalog.courses[code];
    return el("label", { class: "course-check", "data-search": `${code} ${c.title}`.toLowerCase() },
      el("input", { type: "checkbox", value: code, checked: completed.has(code), onchange: onCourseToggle }),
      el("span", { class: "code", text: code }),
      el("span", { class: "title", text: c.title }));
  }

  function onCourseToggle(e) {
    const code = e.target.value;
    if (e.target.checked) { completed.add(code); checkPrereqs(code); }
    else completed.delete(code);
    syncChecks();
  }

  // Taking a course implies its prerequisites (only unambiguous ones, not "A or B").
  function checkPrereqs(code) {
    for (const p of catalog.courses[code].prereqs) {
      if (Array.isArray(p)) {
        if (!p.some((x) => completed.has(x))) { completed.add(p[0]); checkPrereqs(p[0]); }
      } else if (!completed.has(p)) { completed.add(p); checkPrereqs(p); }
    }
  }

  function syncChecks() {
    document.querySelectorAll("#courseList input").forEach((b) => (b.checked = completed.has(b.value)));
    updateCount();
    updateStanding();
  }

  function updateCount() {
    const n = completed.size;
    $("completedCount").textContent = `${n} course${n === 1 ? "" : "s"} selected`;
  }

  function coreDone() {
    // Areas auto-checked because a business course covers them aren't the student's own picks.
    return [...document.querySelectorAll("#coreList input:checked")].filter((i) => !i.dataset.auto).map((i) => i.value);
  }

  function earnedCredits() {
    const busCredits = P.creditsOf(catalog, [...completed]);
    const core = P.status(catalog, { program: program(), completed: [...completed], coreDone: coreDone() }).core;
    // Core areas covered by a business course are already counted in busCredits.
    const coreCredits = core.filter((s) => s.done && !s.viaCourse).length * catalog.coreCredits;
    return busCredits + coreCredits + (Number($("otherCredits").value) || 0);
  }

  function updateStanding() {
    const core = P.status(catalog, { program: program(), completed: [...completed], coreDone: coreDone() }).core;
    for (const s of core) {
      const row = document.querySelector(`.core-check[data-id="${s.id}"]`);
      const auto = row.querySelector(".core-auto");
      auto.hidden = !s.viaCourse;
      auto.textContent = s.viaCourse ? `via ${s.viaCourse}` : "";
      row.classList.toggle("auto", !!s.viaCourse);
      const box = row.querySelector("input");
      if (s.viaCourse) { box.checked = true; box.disabled = true; box.dataset.auto = "1"; }
      else if (box.dataset.auto) { box.checked = false; box.disabled = false; delete box.dataset.auto; }
    }
    const credits = earnedCredits();
    $("standingOut").innerHTML = "";
    $("standingOut").append("Credits earned: ", el("strong", { text: String(credits) }),
      ` · ${P.standingLabel(credits)} standing`);
  }

  $("otherCredits").addEventListener("input", updateStanding);

  function applySearch() {
    const q = $("courseSearch").value.trim().toLowerCase();
    for (const item of document.querySelectorAll("#courseList .course-check")) {
      const groupName = item.parentElement.querySelector("h4, summary")?.textContent.toLowerCase() || "";
      item.hidden = !!q && !item.dataset.search.includes(q) && !groupName.includes(q);
    }
    for (const g of document.querySelectorAll("#courseList .course-group")) {
      g.hidden = !!q && !g.querySelector(".course-check:not([hidden])");
      if (q && g.tagName === "DETAILS" && !g.hidden) g.open = true;
    }
  }
  $("courseSearch").addEventListener("input", applySearch);

  $("clearCourses").addEventListener("click", () => { completed.clear(); syncChecks(); });

  // Credit sliders: business credits can't exceed the semester total.
  function syncSliders(e) {
    const total = $("totalCredits"), bus = $("maxBusiness");
    if (Number(bus.value) > Number(total.value)) {
      if (e && e.target === total) bus.value = total.value; else total.value = Math.max(12, bus.value);
    }
    $("totalOut").textContent = total.value;
    $("busOut").textContent = bus.value;
  }
  $("totalCredits").addEventListener("input", syncSliders);
  $("maxBusiness").addEventListener("input", syncSliders);

  function addBusyRow(value = { day: "M", start: 540, end: 720 }) {
    const sel = (label, opts) => el("select", { "aria-label": label }, opts);
    const daySel = sel("Day", P.DAY_ORDER.map((d) => el("option", { value: d, text: DAY_NAMES[d] })));
    const startSel = sel("From", timeOptions.map((t) => el("option", { value: t, text: P.formatTime(t) })));
    const endSel = sel("To", timeOptions.map((t) => el("option", { value: t, text: P.formatTime(t) })));
    daySel.value = value.day; startSel.value = value.start; endSel.value = value.end;
    const row = el("div", { class: "busy-row" }, daySel, startSel, el("span", { text: "to" }), endSel,
      el("button", { type: "button", class: "btn-icon", "aria-label": "Remove busy time", text: "×", onclick: () => row.remove() }));
    $("busyList").append(row);
  }
  $("addBusy").addEventListener("click", () => addBusyRow());

  // ---------- State ----------

  function readForm() {
    return {
      major: $("major").value, conc: $("conc").value,
      completed: [...completed], coreDone: coreDone(),
      otherCredits: Number($("otherCredits").value) || 0,
      season: $("season").value, year: Number($("year").value),
      totalCredits: Number($("totalCredits").value), maxBusiness: Number($("maxBusiness").value),
      daysOff: [...document.querySelectorAll("#daysOff input:checked")].map((i) => i.value),
      earliest: Number($("earliest").value), latest: Number($("latest").value),
      busy: [...document.querySelectorAll(".busy-row")].map((r) => {
        const [d, s, e] = r.querySelectorAll("select");
        return { day: d.value, start: Number(s.value), end: Number(e.value) };
      }),
    };
  }

  function applyState(s) {
    $("major").value = s.major;
    $("conc").value = s.conc;
    completed.clear();
    s.completed.filter((c) => catalog.courses[c]).forEach((c) => completed.add(c));
    document.querySelectorAll("#coreList input").forEach((i) => (i.checked = s.coreDone.includes(i.value)));
    $("otherCredits").value = s.otherCredits;
    $("season").value = s.season;
    $("year").value = s.year;
    $("totalCredits").value = s.totalCredits;
    $("maxBusiness").value = s.maxBusiness;
    syncSliders();
    document.querySelectorAll("#daysOff input").forEach((i) => (i.checked = s.daysOff.includes(i.value)));
    $("earliest").value = s.earliest;
    $("latest").value = s.latest;
    $("busyList").innerHTML = "";
    (s.busy || []).forEach(addBusyRow);
    onProgramChange();
  }

  function defaultState() {
    const now = new Date();
    const fall = now.getMonth() < 9; // registration is usually for the next term
    return {
      major: "BADM", conc: "MIS", completed: [], coreDone: [], otherCredits: 0,
      season: fall ? "Fall" : "Spring", year: fall ? now.getFullYear() : now.getFullYear() + 1,
      totalCredits: 15, maxBusiness: 12, daysOff: [], earliest: 8 * 60, latest: 21 * 60, busy: [],
    };
  }

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (_) { /* ignore */ }
  applyState(saved ? { ...defaultState(), ...saved } : defaultState());

  // ---------- Submit ----------

  $("plannerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = readForm();
    if (s.latest <= s.earliest) {
      alert("Your 'no classes after' time must be later than your 'no classes before' time.");
      return;
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (_) { /* ignore */ }
    const result = P.plan(catalog, {
      program: { major: s.major, conc: s.conc },
      completed: s.completed, coreDone: s.coreDone, earnedCredits: earnedCredits(),
      term: { season: s.season, year: s.year },
      constraints: { totalCredits: s.totalCredits, maxBusiness: s.maxBusiness, daysOff: s.daysOff,
        earliest: s.earliest, latest: s.latest, busy: s.busy },
    });
    render(result, s);
  });

  // ---------- Render ----------

  function programName(s) {
    const m = catalog.majors[s.major];
    return m.needsConcentration ? `${m.name}: ${catalog.concentrations[s.conc].name}` : m.name;
  }

  function render(result, s) {
    const out = $("output");
    out.innerHTML = "";
    $("emptyState").hidden = true;
    out.hidden = false;
    const termName = `${s.season} ${s.year}`;
    out.append(renderProgress(result, s));
    out.append(renderConsider(result.considered, termName));
    out.append(renderSchedules(result, termName, s));
    out.append(renderRoadmap(result.roadmap));
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bar(label, doneN, need, detail) {
    const pct = need ? Math.round((Math.min(doneN, need) / need) * 100) : 100;
    return el("div", { class: "progress-row" + (pct === 100 ? " complete" : "") },
      el("div", { class: "progress-label" }, el("span", { text: label }), el("span", { class: "muted", text: detail || `${doneN} / ${need}` })),
      el("div", { class: "bar", role: "progressbar", "aria-label": label, "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
        el("div", { class: "bar-fill", style: `width:${pct}%` })));
  }

  function renderProgress(result, s) {
    const panel = el("section", { class: "panel" });
    const st = result.status;
    const busDone = st.groups.reduce((a, g) => a + Math.min(g.done.length, g.need), 0);
    const busNeed = st.groups.reduce((a, g) => a + g.need, 0);
    panel.append(el("div", { class: "panel-head" },
      el("h2", { text: "Degree progress" }),
      el("span", { class: "pill", text: programName(s) })));

    const summary = el("div", { class: "progress-summary" },
      bar("Business requirements", busDone, busNeed, `${busDone} of ${busNeed} courses`),
      bar("General education core", st.core.filter((c) => c.done).length, st.core.length),
      bar("Credits toward degree", result.standing, catalog.degreeCredits, `${result.standing} of ${catalog.degreeCredits} · ${P.standingLabel(result.standing)}`));
    panel.append(summary);

    const details = el("details", { class: "progress-details" }, el("summary", { text: "Requirement details" }));
    let section = null;
    for (const g of st.groups) {
      if (g.section !== section) { section = g.section; details.append(el("h3", { class: "list-section", text: section })); }
      details.append(bar(g.choose ? `${g.name} (choose ${g.choose})` : g.name, g.done.length, g.need));
      if (g.note) details.append(el("p", { class: "group-note", text: g.note }));
    }
    const coreLeft = st.core.filter((c) => !c.done).map((c) => c.name);
    if (coreLeft.length) details.append(el("p", { class: "group-note", text: `Core areas left: ${coreLeft.join(", ")}` }));
    panel.append(details);
    return panel;
  }

  function chip(text) {
    let cls = "chip";
    if (text === "Required") cls += " chip-req";
    else if (/ only$|^Take with|on demand/.test(text)) cls += " chip-warn";
    else if (/^Also counts/.test(text)) cls += " chip-good";
    return el("span", { class: cls, text });
  }

  function renderConsider(c, termName) {
    const section = el("section", { class: "panel" },
      el("div", { class: "panel-head" },
        el("h2", { text: `Classes to consider for ${termName}` }),
        el("span", { class: "pill", text: `${c.eligible.length} eligible` })));

    const ranked = c.eligible.filter((e) => !e.openEnded);
    const open = c.eligible.filter((e) => e.openEnded);

    if (!c.eligible.length) {
      section.append(el("p", { class: "muted", text: "No remaining business requirements are open to you this term. Try the other semester, or check your completed classes and credits." }));
    } else {
      section.append(el("p", { class: "hint", text: "Ranked by how much each class keeps you on track: prerequisite chains and once-a-year courses come first." }));
      const list = el("ol", { class: "consider-list" });
      ranked.forEach((info, i) => list.append(el("li", { class: "consider-item" + (i < 5 ? " top" : "") },
        el("div", { class: "consider-main" },
          el("span", { class: "code", text: info.code }), el("span", { text: info.course.title }),
          el("span", { class: "muted small", text: `${info.course.credits} cr` })),
        el("div", { class: "chips" }, info.reasons.map(chip)))));
      section.append(list);
    }

    // Open-ended requirements: show the options as a pick list.
    const byGroup = {};
    for (const e of open) (byGroup[e.group.id] = byGroup[e.group.id] || { group: e.group, items: [] }).items.push(e);
    for (const { group, items } of Object.values(byGroup)) {
      section.append(el("div", { class: "open-group" },
        el("h3", { text: `${group.name}: pick ${group.choose}` }),
        group.note ? el("p", { class: "hint", text: group.note }) : null,
        el("div", { class: "chips" }, items.map((i) =>
          el("span", { class: "chip chip-option", title: i.course.title, text: `${i.code} ${i.course.title}` })))));
    }

    if (c.coreLeft.length) {
      section.append(el("div", { class: "open-group" },
        el("h3", { text: "General education core still needed" }),
        el("div", { class: "chips" }, c.coreLeft.slice().sort((a, b) => a.year - b.year).map((s) =>
          el("span", { class: "chip", text: s.name })))));
    }

    if (c.blocked.length) {
      section.append(el("details", { class: "blocked" },
        el("summary", { text: `Not available yet (${c.blocked.length})` }),
        el("ul", {}, c.blocked.map((b) => el("li", {},
          el("span", { class: "code", text: b.code }), ` ${b.course.title}: `,
          el("span", { class: "muted", text: b.reasons.join("; ") }))))));
    }
    return section;
  }

  function renderSchedules(result, termName, s) {
    const plans = result.schedules;
    const section = el("section", { class: "panel" },
      el("div", { class: "panel-head" }, el("h2", { text: `Sample schedules for ${termName}` })));

    if (!plans.length) {
      if (result.businessLeft) {
        section.append(el("p", { class: "muted", text: "No conflict-free business schedule fits your constraints. Try freeing up a day, widening your time window, or removing a busy time." }));
      }
      if (result.onlyFillers.length) {
        section.append(el("p", { text: "Fill this semester with: " + result.onlyFillers.map((f) => f.name).join(", ") + "." }));
      }
      return section;
    }

    const tabs = el("div", { class: "tabs", role: "tablist" });
    const body = el("div", { class: "tab-body" });
    plans.forEach((plan, i) => {
      const btn = el("button", { type: "button", class: "tab", role: "tab", "aria-selected": String(i === 0),
        onclick: () => {
          tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", "false"));
          btn.setAttribute("aria-selected", "true");
          body.innerHTML = "";
          body.append(renderPlan(plan, termName));
        } },
        el("strong", { text: plan.name }),
        el("span", { class: "small", text: `${plan.totalCredits} cr · ${plan.days} day${plan.days === 1 ? "" : "s"} on campus` }));
      tabs.append(btn);
    });
    body.append(renderPlan(plans[0], termName));
    section.append(tabs, body);

    if (plans[0].credits < s.maxBusiness) {
      section.append(el("p", { class: "note", text: `Business courses total ${plans[0].credits} credits, under your ${s.maxBusiness}-credit limit. That's all your eligible classes allow with these constraints, so core and elective slots fill the rest.` }));
    }
    return section;
  }

  const timeRange = (sec) => (sec.arranged ? "Arranged" : `${sec.days} ${P.formatTime(sec.start)}–${P.formatTime(sec.end)}`);

  function renderPlan(plan, termName) {
    const stats = el("div", { class: "plan-stats" },
      stat("Total credits", `${plan.totalCredits} (${plan.credits} business)`),
      stat("Days on campus", plan.daysList.map((d) => DAY_NAMES[d]).join(", ") || "None fixed"),
      stat("First class", plan.earliestStart != null ? P.formatTime(plan.earliestStart) : "—"),
      stat("Last class ends", plan.latestEnd != null ? P.formatTime(plan.latestEnd) : "—"));

    const rows = plan.courses.map((c) => el("tr", {},
      el("td", { class: "code", text: c.code }),
      el("td", {}, c.title, " ", c.required ? null : el("span", { class: "chip", text: c.group })),
      el("td", { text: c.section.id }),
      el("td", { text: timeRange(c.section) }),
      el("td", { text: c.credits })));
    const fillRows = plan.fillers.map((f) => el("tr", { class: "filler-row" },
      el("td", { class: "code", text: f.kind === "core" ? "CORE" : "ELEC" }),
      el("td", {}, f.name, " ", el("span", { class: "chip", text: f.kind === "core" ? "Core" : "Elective" })),
      el("td", { text: "—" }),
      el("td", { class: "muted", text: "Pick any section that fits" }),
      el("td", { text: f.credits })));

    const table = el("table", { class: "plan-table" },
      el("thead", {}, el("tr", {}, ["Course", "Title", "Section", "Meets", "Credits"].map((h) => el("th", { text: h })))),
      el("tbody", {}, rows, fillRows));

    const copyBtn = el("button", { type: "button", class: "btn-secondary", text: "Copy registration list",
      onclick: async () => {
        const lines = plan.courses.map((c) => `${c.code}-${c.section.id}  ${c.title}  ${timeRange(c.section)}  (${c.credits} cr)`)
          .concat(plan.fillers.map((f) => `${f.kind === "core" ? "Core" : "Elective"}: ${f.name}  (${f.credits} cr)`));
        const text = `${termName}: ${plan.name}\n${lines.join("\n")}\nTotal: ${plan.totalCredits} credits`;
        try { await navigator.clipboard.writeText(text); copyBtn.textContent = "Copied!"; }
        catch (_) { copyBtn.textContent = "Copy failed"; }
        setTimeout(() => (copyBtn.textContent = "Copy registration list"), 1800);
      } });

    return el("div", { class: "plan" },
      el("p", { class: "hint", text: plan.blurb }),
      stats,
      el("div", { class: "table-wrap" }, table),
      plan.earliestStart != null ? renderWeek(plan) : null,
      el("p", { class: "hint small", text: "Section times are samples. Check the official schedule for real times." }),
      el("div", { class: "actions" }, copyBtn,
        el("button", { type: "button", class: "btn-secondary", text: "Print", onclick: () => window.print() })));
  }

  function stat(label, value) {
    return el("div", { class: "stat" }, el("span", { class: "stat-label", text: label }), el("span", { class: "stat-value", text: String(value) }));
  }

  function renderWeek(plan) {
    const timed = plan.courses.filter((c) => !c.section.arranged);
    const startHour = Math.min(8, Math.floor(plan.earliestStart / 60));
    const endHour = Math.max(17, Math.ceil(plan.latestEnd / 60));
    const PX = 0.8;
    const grid = el("div", { class: "week", style: `--h:${(endHour - startHour) * 60 * PX}px` });
    const timesBody = el("div", { class: "week-col-body" });
    for (let h = startHour; h < endHour; h++) {
      timesBody.append(el("div", { class: "hour-label", style: `top:${(h - startHour) * 60 * PX}px`, text: P.formatTime(h * 60).replace(":00", "") }));
    }
    grid.append(el("div", { class: "week-times" }, el("div", { class: "week-head" }), timesBody));
    const colorOf = new Map(timed.map((c, i) => [c.code, i % 6]));
    for (const d of P.DAY_ORDER) {
      const body = el("div", { class: "week-col-body" });
      for (let h = startHour; h < endHour; h++) body.append(el("div", { class: "hour-line", style: `top:${(h - startHour) * 60 * PX}px` }));
      for (const c of timed) {
        if (!c.section.days.includes(d)) continue;
        const s = P.toMinutes(c.section.start), e = P.toMinutes(c.section.end);
        body.append(el("div", { class: `block c${colorOf.get(c.code)}`,
          style: `top:${(s - startHour * 60) * PX}px;height:${(e - s) * PX}px`,
          title: `${c.code} ${c.title}\n${P.formatTime(s)}–${P.formatTime(e)}` },
          el("strong", { text: c.code }), el("span", { text: P.formatTime(s) })));
      }
      grid.append(el("div", { class: "week-col" + (plan.daysList.includes(d) ? "" : " off") },
        el("div", { class: "week-head", text: DAY_NAMES[d] }), body));
    }
    return el("div", { class: "week-wrap" }, grid);
  }

  function renderRoadmap(r) {
    const last = r.semesters[r.semesters.length - 1];
    const section = el("section", { class: "panel" },
      el("div", { class: "panel-head" },
        el("h2", { text: "Graduation roadmap" }),
        r.complete && last ? el("span", { class: "pill pill-good", text: `Graduate ${last.term}` }) : null));

    if (!r.semesters.length && r.complete) {
      section.append(el("p", { text: "You've met every requirement and have enough credits to graduate. Congratulations!" }));
      return section;
    }
    section.append(el("p", { class: "hint", text: `One path to graduation (${catalog.degreeCredits} credits), following the Fastest Track each term. Your time limits apply to the first semester only, since future class times aren't posted yet.` }));

    const list = el("div", { class: "roadmap" });
    for (const sem of r.semesters) {
      list.append(el("div", { class: "sem" },
        el("div", { class: "sem-head" }, el("strong", { text: sem.term }), el("span", { class: "muted small", text: `${sem.credits} cr · ${sem.standing}` })),
        el("ul", {},
          sem.business.map((c) => el("li", {}, el("span", { class: "code", text: c.code }), " ", c.title)),
          sem.fillers.map((f) => el("li", { class: "filler" }, f.kind === "core" ? `Core: ${f.name}` : f.name)))));
    }
    section.append(list);

    if (!r.complete) {
      const left = [...r.unfinished, ...r.coreLeft.map((c) => `Core: ${c}`)];
      section.append(el("p", { class: "note", text: `Still unplanned: ${left.join("; ")}. Your constraints may be too tight. Try loosening them.` }));
    }
    return section;
  }
})();
