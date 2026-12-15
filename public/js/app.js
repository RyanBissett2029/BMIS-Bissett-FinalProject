// UI: reads the form, calls Planner, renders results.
(function () {
  "use strict";

  const catalog = window.CATALOG;
  const P = window.Planner;
  const STORAGE_KEY = "course-compass-v1";
  const DAY_NAMES = { M: "Mon", T: "Tue", W: "Wed", R: "Thu", F: "Fri" };

  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  };

  // ---------- Setup ----------

  $("catalogName").textContent = catalog.school;

  for (const [key, m] of Object.entries(catalog.majors)) {
    $("major").append(el("option", { value: key, text: m.name }));
  }

  const timeOptions = [];
  for (let h = 7; h <= 22; h++) timeOptions.push(h * 60);
  for (const t of timeOptions) {
    $("earliest").append(el("option", { value: t, text: P.formatTime(t) }));
    $("latest").append(el("option", { value: t, text: P.formatTime(t) }));
  }

  for (const d of P.DAY_ORDER) {
    $("daysOff").append(
      el("label", { class: "day-toggle" },
        el("input", { type: "checkbox", value: d }),
        el("span", { text: DAY_NAMES[d] }))
    );
  }

  // Course checklist grouped by subject
  const SUBJECT_NAMES = {
    BUS: "Business", MATH: "Math", ECON: "Economics", ACCT: "Accounting", STAT: "Statistics",
    BMIS: "Information Systems", BLAW: "Business Law", FIN: "Finance", MKTG: "Marketing",
    MGMT: "Management", OPS: "Operations",
  };
  const bySubject = {};
  for (const code of Object.keys(catalog.courses).sort(compareCodes)) {
    const subj = code.split(" ")[0];
    (bySubject[subj] = bySubject[subj] || []).push(code);
  }
  const subjectOrder = ["BUS", "MATH", "ECON", "STAT", "ACCT", "BMIS", "BLAW", "FIN", "MKTG", "MGMT", "OPS"]
    .filter((s) => bySubject[s])
    .concat(Object.keys(bySubject).filter((s) => !SUBJECT_NAMES[s]));

  for (const subj of subjectOrder) {
    const group = el("div", { class: "course-group", "data-subject": subj },
      el("h3", { text: SUBJECT_NAMES[subj] || subj }));
    for (const code of bySubject[subj]) {
      const c = catalog.courses[code];
      group.append(
        el("label", { class: "course-check", "data-search": `${code} ${c.title}`.toLowerCase() },
          el("input", { type: "checkbox", value: code, onchange: onCourseToggle }),
          el("span", { class: "code", text: code }),
          el("span", { class: "title", text: c.title }))
      );
    }
    $("courseList").append(group);
  }

  function compareCodes(a, b) {
    const [sa, na] = a.split(" ");
    const [sb, nb] = b.split(" ");
    return sa.localeCompare(sb) || Number(na) - Number(nb);
  }

  function courseBoxes() {
    return [...document.querySelectorAll('#courseList input[type="checkbox"]')];
  }

  function onCourseToggle(e) {
    if (e.target.checked) checkPrereqs(e.target.value);
    updateCount();
  }

  function checkPrereqs(code) {
    for (const p of catalog.courses[code].prereqs) {
      const box = courseBoxes().find((b) => b.value === p);
      if (box && !box.checked) { box.checked = true; checkPrereqs(p); }
    }
  }

  function updateCount() {
    const n = courseBoxes().filter((b) => b.checked).length;
    $("completedCount").textContent = `${n} course${n === 1 ? "" : "s"} selected`;
  }

  $("courseSearch").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    for (const group of document.querySelectorAll(".course-group")) {
      let visible = 0;
      for (const item of group.querySelectorAll(".course-check")) {
        const match = !q || item.dataset.search.includes(q) ||
          (SUBJECT_NAMES[group.dataset.subject] || "").toLowerCase().includes(q);
        item.hidden = !match;
        if (match) visible++;
      }
      group.hidden = visible === 0;
    }
  });

  $("clearCourses").addEventListener("click", () => {
    courseBoxes().forEach((b) => (b.checked = false));
    updateCount();
  });

  $("maxCredits").addEventListener("input", (e) => ($("creditsOut").textContent = e.target.value));

  // Busy times
  function addBusyRow(value = { day: "M", start: 540, end: 720 }) {
    const daySel = el("select", { "aria-label": "Day" },
      P.DAY_ORDER.map((d) => el("option", { value: d, text: DAY_NAMES[d] })));
    const startSel = el("select", { "aria-label": "From" }, timeOptions.map((t) => el("option", { value: t, text: P.formatTime(t) })));
    const endSel = el("select", { "aria-label": "To" }, timeOptions.map((t) => el("option", { value: t, text: P.formatTime(t) })));
    daySel.value = value.day;
    startSel.value = value.start;
    endSel.value = value.end;
    const row = el("div", { class: "busy-row" },
      daySel, startSel, el("span", { text: "to" }), endSel,
      el("button", { type: "button", class: "btn-icon", "aria-label": "Remove busy time", text: "×",
        onclick: () => row.remove() }));
    $("busyList").append(row);
  }
  $("addBusy").addEventListener("click", () => addBusyRow());

  // ---------- Read / save state ----------

  function readForm() {
    return {
      majorKey: $("major").value,
      completed: courseBoxes().filter((b) => b.checked).map((b) => b.value),
      season: $("season").value,
      year: Number($("year").value),
      maxCredits: Number($("maxCredits").value),
      daysOff: [...document.querySelectorAll("#daysOff input:checked")].map((i) => i.value),
      earliest: Number($("earliest").value),
      latest: Number($("latest").value),
      busy: [...document.querySelectorAll(".busy-row")].map((r) => {
        const [d, s, e] = r.querySelectorAll("select");
        return { day: d.value, start: Number(s.value), end: Number(e.value) };
      }),
    };
  }

  function applyState(s) {
    $("major").value = s.majorKey;
    courseBoxes().forEach((b) => (b.checked = s.completed.includes(b.value)));
    $("season").value = s.season;
    $("year").value = s.year;
    $("maxCredits").value = s.maxCredits;
    $("creditsOut").textContent = s.maxCredits;
    document.querySelectorAll("#daysOff input").forEach((i) => (i.checked = s.daysOff.includes(i.value)));
    $("earliest").value = s.earliest;
    $("latest").value = s.latest;
    $("busyList").innerHTML = "";
    (s.busy || []).forEach(addBusyRow);
    updateCount();
  }

  function defaultState() {
    const now = new Date();
    // Registration usually happens for the *next* term.
    const fall = now.getMonth() < 9;
    return {
      majorKey: "BMIS", completed: [], season: fall ? "Fall" : "Spring",
      year: fall ? now.getFullYear() : now.getFullYear() + 1,
      maxCredits: 15, daysOff: [], earliest: 8 * 60, latest: 21 * 60, busy: [],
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
      majorKey: s.majorKey,
      completed: s.completed,
      term: { season: s.season, year: s.year },
      constraints: { maxCredits: s.maxCredits, daysOff: s.daysOff, earliest: s.earliest, latest: s.latest, busy: s.busy },
    });
    render(result, s);
  });

  // ---------- Render ----------

  function render(result, s) {
    const out = $("output");
    out.innerHTML = "";
    $("emptyState").hidden = true;
    out.hidden = false;

    const termName = `${s.season} ${s.year}`;
    out.append(renderProgress(result.progress, s));
    out.append(renderConsider(result.considered, termName));
    out.append(renderSchedules(result.schedules, termName, s));
    out.append(renderRoadmap(result.roadmap));
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderProgress(groups, s) {
    let total = 0, done = 0;
    const rows = groups.map((g) => {
      const need = g.needed ?? g.courses.length;
      total += need; done += g.done.length;
      const pct = need ? Math.round((g.done.length / need) * 100) : 100;
      return el("div", { class: "progress-row" },
        el("div", { class: "progress-label" },
          el("span", { text: g.name }),
          el("span", { class: "muted", text: g.needed ? `${g.done.length} of ${need} electives` : `${g.done.length} / ${need}` })),
        el("div", { class: "bar", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
          el("div", { class: "bar-fill", style: `width:${pct}%` })));
    });
    const pct = Math.round((done / total) * 100);
    return el("section", { class: "panel" },
      el("div", { class: "panel-head" },
        el("h2", { text: "Degree progress" }),
        el("span", { class: "pill", text: `${catalog.majors[s.majorKey].name} · ${pct}% complete` })),
      rows);
  }

  function renderConsider(c, termName) {
    const section = el("section", { class: "panel" },
      el("div", { class: "panel-head" },
        el("h2", { text: `Classes to consider for ${termName}` }),
        el("span", { class: "pill", text: `${c.eligible.length} eligible` })));

    if (!c.eligible.length) {
      section.append(el("p", { class: "muted", text: "No remaining requirements are available to you this term. Try the other semester, or check that your completed classes are correct." }));
    } else {
      section.append(el("p", { class: "hint", text: "Ranked by how much each class keeps you on track. Courses that unlock others or are only offered this term come first." }));
      const list = el("ol", { class: "consider-list" });
      c.eligible.forEach((info, i) => {
        list.append(el("li", { class: "consider-item" + (i < 5 ? " top" : "") },
          el("div", { class: "consider-main" },
            el("span", { class: "code", text: info.code }),
            el("span", { text: info.course.title }),
            el("span", { class: "muted small", text: `${info.course.credits} cr` })),
          el("div", { class: "chips" }, info.reasons.map((r) =>
            el("span", { class: "chip" + (r === "Required" ? " chip-req" : r.endsWith("only") ? " chip-warn" : ""), text: r })))));
      });
      section.append(list);
    }

    if (c.blocked.length) {
      const details = el("details", { class: "blocked" },
        el("summary", { text: `Not available yet (${c.blocked.length})` }),
        el("ul", {}, c.blocked.map((b) =>
          el("li", {}, el("span", { class: "code", text: b.code }), ` ${b.course.title}: `,
            el("span", { class: "muted", text: b.reasons.join("; ") })))));
      section.append(details);
    }
    return section;
  }

  function renderSchedules(plans, termName, s) {
    const section = el("section", { class: "panel" },
      el("div", { class: "panel-head" }, el("h2", { text: `Sample schedules for ${termName}` })));

    if (!plans.length) {
      section.append(el("p", { class: "muted", text: "No conflict-free schedule fits your time constraints. Try freeing up a day, widening your time window, or removing a busy time." }));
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
        el("span", { class: "small", text: `${plan.credits} cr · ${plan.days} day${plan.days > 1 ? "s" : ""}` }));
      tabs.append(btn);
    });
    body.append(renderPlan(plans[0], termName));
    section.append(tabs, body);

    if (plans[0].credits < s.maxCredits) {
      section.append(el("p", { class: "note", text: `Plans total ${plans[0].credits} credits, under your ${s.maxCredits}-credit limit. That's all your eligible classes allow with these constraints. Fill the rest with gen-eds or other electives.` }));
    }
    return section;
  }

  function renderPlan(plan, termName) {
    const stats = el("div", { class: "plan-stats" },
      stat("Credits", plan.credits),
      stat("Days on campus", plan.daysList.map((d) => DAY_NAMES[d]).join(", ")),
      stat("First class", P.formatTime(plan.earliestStart)),
      stat("Last class ends", P.formatTime(plan.latestEnd)));

    const table = el("table", { class: "plan-table" },
      el("thead", {}, el("tr", {}, ["Course", "Title", "Section", "Meets", "Credits"].map((h) => el("th", { text: h })))),
      el("tbody", {}, plan.courses.map((c) => el("tr", {},
        el("td", { class: "code", text: c.code }),
        el("td", {}, c.title, c.isElective ? el("span", { class: "chip", text: "Elective" }) : null),
        el("td", { text: c.section.id }),
        el("td", { text: `${c.section.days} ${P.formatTime(c.section.start)}–${P.formatTime(c.section.end)}` }),
        el("td", { text: c.credits })))));

    const copyBtn = el("button", { type: "button", class: "btn-secondary", text: "Copy registration list",
      onclick: async () => {
        const text = `${termName}: ${plan.name}\n` + plan.courses.map((c) =>
          `${c.code}-${c.section.id}  ${c.title}  ${c.section.days} ${P.formatTime(c.section.start)}-${P.formatTime(c.section.end)}  (${c.credits} cr)`).join("\n") +
          `\nTotal: ${plan.credits} credits`;
        try { await navigator.clipboard.writeText(text); copyBtn.textContent = "Copied!"; }
        catch (_) { copyBtn.textContent = "Copy failed"; }
        setTimeout(() => (copyBtn.textContent = "Copy registration list"), 1800);
      } });

    return el("div", { class: "plan" },
      el("p", { class: "hint", text: plan.blurb }),
      stats,
      el("div", { class: "table-wrap" }, table),
      renderWeek(plan),
      el("div", { class: "actions" }, copyBtn,
        el("button", { type: "button", class: "btn-secondary", text: "Print", onclick: () => window.print() })));
  }

  function stat(label, value) {
    return el("div", { class: "stat" }, el("span", { class: "stat-label", text: label }), el("span", { class: "stat-value", text: String(value) }));
  }

  // Weekly calendar grid
  function renderWeek(plan) {
    const startHour = Math.min(8, Math.floor(plan.earliestStart / 60));
    const endHour = Math.max(17, Math.ceil(plan.latestEnd / 60));
    const PX_PER_MIN = 0.8;
    const height = (endHour - startHour) * 60 * PX_PER_MIN;

    const grid = el("div", { class: "week", style: `--h:${height}px` });
    const times = el("div", { class: "week-times" }, el("div", { class: "week-head" }));
    const timesBody = el("div", { class: "week-col-body" });
    for (let h = startHour; h < endHour; h++) {
      timesBody.append(el("div", { class: "hour-label", style: `top:${(h - startHour) * 60 * PX_PER_MIN}px`, text: P.formatTime(h * 60).replace(":00", "") }));
    }
    times.append(timesBody);
    grid.append(times);

    plan.courses.forEach((c, idx) => (c._color = idx % 6));
    for (const d of P.DAY_ORDER) {
      const body = el("div", { class: "week-col-body" });
      for (let h = startHour; h < endHour; h++) {
        body.append(el("div", { class: "hour-line", style: `top:${(h - startHour) * 60 * PX_PER_MIN}px` }));
      }
      for (const c of plan.courses) {
        if (!c.section.days.includes(d)) continue;
        const s = P.toMinutes(c.section.start), e = P.toMinutes(c.section.end);
        body.append(el("div", {
          class: `block c${c._color}`,
          style: `top:${(s - startHour * 60) * PX_PER_MIN}px;height:${(e - s) * PX_PER_MIN}px`,
          title: `${c.code} ${c.title}\n${P.formatTime(s)}–${P.formatTime(e)}`,
        }, el("strong", { text: c.code }), el("span", { text: `${P.formatTime(s)}` })));
      }
      grid.append(el("div", { class: "week-col" + (plan.daysList.includes(d) ? "" : " off") },
        el("div", { class: "week-head", text: DAY_NAMES[d] }), body));
    }
    return el("div", { class: "week-wrap" }, grid);
  }

  function renderRoadmap(r) {
    const section = el("section", { class: "panel" },
      el("div", { class: "panel-head" },
        el("h2", { text: "Graduation roadmap" }),
        r.complete && r.semesters.length
          ? el("span", { class: "pill pill-good", text: `Done by ${r.semesters[r.semesters.length - 1].term}` })
          : null));

    if (!r.semesters.length && r.complete) {
      section.append(el("p", { text: "You've completed every business requirement for this major. Congratulations!" }));
      return section;
    }
    section.append(el("p", { class: "hint", text: "One path to finish your business requirements, following the Fastest Track each term. Your time limits apply to the first semester only, since future section times aren't posted yet." }));

    const list = el("div", { class: "roadmap" });
    for (const sem of r.semesters) {
      list.append(el("div", { class: "sem" },
        el("div", { class: "sem-head" }, el("strong", { text: sem.term }), el("span", { class: "muted small", text: `${sem.credits} cr` })),
        sem.courses.length
          ? el("ul", {}, sem.courses.map((c) => el("li", {}, el("span", { class: "code", text: c.code }), " ", c.title)))
          : el("p", { class: "muted small", text: "No requirements can be scheduled this term." })));
    }
    section.append(list);

    if (!r.complete) {
      const left = r.unfinished.slice();
      if (r.electivesUnfinished) left.push(`${r.electivesUnfinished} major elective(s)`);
      section.append(el("p", { class: "note", text: `Still unplanned: ${left.join(", ")}. Your constraints may be too tight for these. Try loosening them.` }));
    }
    return section;
  }
})();
