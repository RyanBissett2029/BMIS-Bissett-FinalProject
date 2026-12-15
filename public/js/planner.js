// Planning engine: no DOM access here, so it can be tested in Node.
(function (root) {
  "use strict";

  const DAY_ORDER = ["M", "T", "W", "R", "F"];

  function toMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function formatTime(t) {
    const mins = typeof t === "number" ? t : toMinutes(t);
    let h = Math.floor(mins / 60);
    const m = mins % 60;
    const suffix = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")}${suffix}`;
  }

  const nextTerm = (t) => (t.season === "Fall" ? { season: "Spring", year: t.year + 1 } : { season: "Fall", year: t.year });
  const termLabel = (t) => `${t.season} ${t.year}`;
  const levelOf = (code) => parseInt(code.split(" ")[1], 10) || 0;
  const subjectOf = (code) => code.split(" ")[0];

  function standingLabel(credits) {
    if (credits >= 90) return "Senior";
    if (credits >= 60) return "Junior";
    if (credits >= 30) return "Sophomore";
    return "First-Year";
  }

  // ---------- Requirements ----------

  // program = { major: "ACCT" | "MKTG" | "BADM", conc: "FIN" | ... }
  function requirementsFor(catalog, program) {
    const groups = catalog.common.map((g) => ({ ...g, section: "Business Common Curriculum" }));
    const major = catalog.majors[program.major];
    if (!major) throw new Error(`Unknown major ${program.major}`);

    if (major.needsConcentration) {
      const conc = catalog.concentrations[program.conc];
      if (!conc) throw new Error("Choose a concentration");
      const section = `${conc.name} Concentration`;
      conc.groups.forEach((g) => groups.push({ ...g, section }));

      const taken = new Set(groups.flatMap((g) => g.courses));
      const concCourses = new Set(conc.groups.flatMap((g) => g.courses));
      const broadening = Object.keys(catalog.courses).filter((c) =>
        catalog.broadeningSubjects.includes(subjectOf(c)) && levelOf(c) >= 300 &&
        !concCourses.has(c) && !taken.has(c) && catalog.courses[c].credits >= 3);
      const intlExp = Object.keys(catalog.courses).filter((c) => catalog.courses[c].intl || catalog.courses[c].exp);

      groups.push({ id: "broad", name: "Broadening Course", choose: 1, openEnded: true, courses: broadening, section: "Business Administration Major",
        note: "Any upper-division business course outside your concentration." });
      groups.push({ id: "intlexp", name: "International or Experiential Course", choose: 1, openEnded: true, courses: intlExp,
        section: "Business Administration Major", note: "An international course, or an experiential course or internship." });
    } else {
      major.groups.forEach((g) => groups.push({ ...g, section: `${major.name} Major` }));
    }
    return groups;
  }

  // Order used to assign completed courses to groups: "take all" groups first,
  // then "choose" groups from the smallest pool to the largest.
  function allocationOrder(groups) {
    return groups.slice().sort((a, b) => {
      const ka = a.choose ? 1 : 0, kb = b.choose ? 1 : 0;
      return ka - kb || (a.choose ? a.courses.length - b.courses.length : 0);
    });
  }

  function allocate(groups, completed) {
    const done = new Set(completed);
    const used = new Set();
    const result = {};
    for (const g of allocationOrder(groups)) {
      const picked = [];
      if (!g.choose) {
        for (const c of g.courses) if (done.has(c) && !used.has(c)) { picked.push(c); used.add(c); }
      } else {
        for (const c of g.courses) {
          if (picked.length >= g.choose) break;
          if (!done.has(c) || used.has(c)) continue;
          if (g.limit && !g.limit([...picked, c])) continue;
          picked.push(c); used.add(c);
        }
      }
      result[g.id] = picked;
    }
    return { byGroup: result, used };
  }

  function coreStatus(catalog, coreDone, courses) {
    const have = new Set(courses);
    return catalog.core.map((slot) => ({
      ...slot,
      done: coreDone.includes(slot.id) || (slot.satisfiedBy || []).some((c) => have.has(c)),
      viaCourse: (slot.satisfiedBy || []).find((c) => have.has(c)) || null,
    }));
  }

  function creditsOf(catalog, codes) {
    return codes.reduce((s, c) => s + (catalog.courses[c] ? catalog.courses[c].credits : 0), 0);
  }

  // Full picture of where the student stands.
  function status(catalog, input) {
    const groups = requirementsFor(catalog, input.program);
    const alloc = allocate(groups, input.completed);
    const outGroups = groups.map((g) => {
      const done = alloc.byGroup[g.id];
      const need = g.choose || g.courses.length;
      return { ...g, done, need, left: Math.max(0, need - done.length) };
    });
    const core = coreStatus(catalog, input.coreDone, input.completed);
    return { groups: outGroups, used: alloc.used, core };
  }

  // ---------- Prerequisites ----------

  function prereqItemMet(item, done) {
    return Array.isArray(item) ? item.some((c) => done.has(c)) : done.has(item);
  }

  function prereqText(item) {
    return Array.isArray(item) ? item.join(" or ") : item;
  }

  // How long is the chain of still-needed courses hanging off each course?
  function dependencyStats(catalog, needed) {
    const neededSet = new Set(needed);
    const children = {};
    for (const code of needed) {
      for (const item of catalog.courses[code].prereqs) {
        for (const p of [].concat(item)) (children[p] = children[p] || []).push(code);
      }
    }
    const memo = {};
    const depth = (c) => {
      if (c in memo) return memo[c];
      memo[c] = 0;
      const kids = (children[c] || []).filter((k) => neededSet.has(k));
      memo[c] = kids.length ? 1 + Math.max(...kids.map(depth)) : 0;
      return memo[c];
    };
    const descendants = (c, seen = new Set()) => {
      for (const k of children[c] || []) if (!seen.has(k)) { seen.add(k); descendants(k, seen); }
      return seen;
    };
    const out = {};
    for (const c of Object.keys(catalog.courses)) {
      out[c] = { depth: depth(c), unlocks: [...descendants(c)].filter((d) => neededSet.has(d)) };
    }
    return out;
  }

  // ---------- Courses to consider ----------

  const BIG_POOL = 12; // "choose" groups larger than this are open-ended
  const isOpenEnded = (g) => !!g.choose && (g.openEnded || g.courses.length > BIG_POOL);

  function coursesToConsider(catalog, input, season, standing) {
    const st = status(catalog, input);
    const done = new Set(input.completed);
    const coreLeft = st.core.filter((s) => !s.done);

    // Candidate courses, each tied to the group it would count toward.
    const candidates = new Map();
    for (const g of allocationOrder(st.groups)) {
      if (!g.left) continue;
      for (const c of g.courses) {
        if (done.has(c) || st.used.has(c) || candidates.has(c)) continue;
        candidates.set(c, { code: c, group: g, required: !g.choose });
      }
    }

    // Courses that drive prerequisite chains: required courses + small choice lists.
    const needed = [...candidates.values()]
      .filter((x) => x.required || !isOpenEnded(x.group))
      .map((x) => x.code);
    const deps = dependencyStats(catalog, needed);

    const eligible = [];
    const blocked = [];
    for (const cand of candidates.values()) {
      const course = catalog.courses[cand.code];
      const missing = course.prereqs.filter((p) => !prereqItemMet(p, done));
      const coreqs = missing.filter((p) => !Array.isArray(p) && course.concurrent.includes(p));
      const hardMissing = missing.filter((p) => !coreqs.includes(p));
      const offered = course.terms.includes(season);
      const standingOk = standing >= course.standing;
      const info = {
        ...cand, course, depth: deps[cand.code].depth, unlocks: deps[cand.code].unlocks,
        missing: hardMissing, coreqs, offered, standingOk,
        coreHits: coreLeft.filter((s) => (s.satisfiedBy || []).includes(cand.code)).map((s) => s.name),
        openEnded: !cand.required && isOpenEnded(cand.group),
      };
      if (!hardMissing.length && offered && standingOk) {
        info.score = priorityScore(info, season);
        info.reasons = reasonsFor(info, season);
        eligible.push(info);
      } else {
        info.reasons = [];
        if (hardMissing.length) info.reasons.push(`Needs ${hardMissing.map(prereqText).join(", ")}`);
        if (!standingOk) info.reasons.push(`${standingLabel(course.standing)} standing (${course.standing}+ credits)`);
        if (!offered) info.reasons.push(`Not offered in ${season}`);
        blocked.push(info);
      }
    }
    // A course whose same-semester prerequisite isn't available this term can't be taken.
    const eligibleCodes = new Set(eligible.map((e) => e.code));
    const final = eligible.filter((e) => e.coreqs.every((c) => eligibleCodes.has(c)));

    final.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
    blocked.sort((a, b) => a.missing.length - b.missing.length || a.code.localeCompare(b.code));
    return { status: st, eligible: final, blocked, coreLeft };
  }

  function priorityScore(info, season) {
    const onlyThisTerm = info.course.terms.length === 1 && info.course.terms[0] === season;
    return (
      info.depth * 10 +
      info.unlocks.length * 3 +
      (info.required ? 6 : info.openEnded ? 0 : 3) +
      (info.required && levelOf(info.code) < 300 ? 5 : 0) + // finish lower-division core early
      (onlyThisTerm && !info.openEnded ? 4 : 0) +
      info.coreHits.length * 2 -
      (info.course.demand ? 1 : 0) +
      (500 - levelOf(info.code)) / 100
    );
  }

  function reasonsFor(info, season) {
    const r = [];
    if (info.depth >= 2) r.push(`Starts a ${info.depth + 1}-course chain`);
    if (info.unlocks.length) r.push(`Unlocks ${info.unlocks.length} course${info.unlocks.length > 1 ? "s" : ""}`);
    if (info.course.terms.length === 1) r.push(`${season} only`);
    if (info.coreHits.length) r.push(`Also counts for ${info.coreHits.join(", ")}`);
    if (info.required && levelOf(info.code) < 300) r.push("Lower-division core");
    if (info.coreqs.length) r.push(`Take with ${info.coreqs.join(", ")}`);
    if (info.course.demand) r.push("Offered on demand");
    r.push(info.required ? "Required" : info.group.name);
    return r;
  }

  // ---------- Schedule building ----------

  function sectionMeetings(section) {
    const start = toMinutes(section.start), end = toMinutes(section.end);
    return section.days.split("").map((day) => ({ day, start, end }));
  }

  const overlaps = (a, b) => a.day === b.day && a.start < b.end && b.start < a.end;

  function sectionFits(section, c) {
    return sectionMeetings(section).every((m) =>
      !c.daysOff.includes(m.day) && m.start >= c.earliest && m.end <= c.latest && !c.busy.some((b) => overlaps(m, b)));
  }

  const ARRANGED = { id: "TBA", days: "", start: null, end: null, arranged: true };

  function buildSchedules(catalog, considered, constraints) {
    const options = considered.eligible
      .slice(0, 14)
      .map((c) => {
        const secs = c.course.sections.length ? c.course.sections.filter((s) => sectionFits(s, constraints)) : [ARRANGED];
        return { ...c, sections: secs };
      })
      .filter((c) => c.sections.length);

    const left = {};
    const doneInGroup = {};
    for (const g of considered.status.groups) { left[g.id] = g.left; doneInGroup[g.id] = g.done; }

    const results = [];
    const LIMIT = 40000;
    const chosenByGroup = {};

    function groupOk(opt) {
      const g = opt.group;
      const picked = chosenByGroup[g.id] || [];
      if (picked.length + 1 > left[g.id]) return false;
      if (g.limit && !g.limit([...doneInGroup[g.id], ...picked, opt.code])) return false;
      return true;
    }

    function dfs(i, chosen, meetings, credits) {
      if (results.length >= LIMIT) return;
      if (i === options.length) {
        if (!chosen.length) return;
        const codes = new Set(chosen.map((x) => x.info.code));
        if (chosen.every((x) => x.info.coreqs.every((c) => codes.has(c)))) results.push({ picks: chosen.slice(), credits });
        return;
      }
      const opt = options[i];
      const cr = opt.course.credits;
      if (credits + cr <= constraints.maxBusiness && groupOk(opt)) {
        for (const sec of opt.sections) {
          const ms = sec.arranged ? [] : sectionMeetings(sec);
          if (ms.some((m) => meetings.some((x) => overlaps(m, x)))) continue;
          chosen.push({ info: opt, section: sec });
          (chosenByGroup[opt.group.id] = chosenByGroup[opt.group.id] || []).push(opt.code);
          dfs(i + 1, chosen, meetings.concat(ms), credits + cr);
          chosenByGroup[opt.group.id].pop();
          chosen.pop();
        }
      }
      dfs(i + 1, chosen, meetings, credits);
    }
    dfs(0, [], [], 0);

    if (!results.length) return [];
    const best = Math.max(...results.map((r) => r.credits));
    const full = results.filter((r) => r.credits === best).map(describe);

    const goals = [
      { key: "fastest", name: "Fastest Track", blurb: "Prioritizes prerequisite chains and once-a-year courses so you graduate on time.",
        rank: (a, b) => b.priority - a.priority || a.days - b.days },
      { key: "compact", name: "Compact Week", blurb: "Packs your classes into the fewest days on campus.",
        rank: (a, b) => a.days - b.days || a.gapMinutes - b.gapMinutes || b.priority - a.priority },
      { key: "late", name: "Sleep-In Schedule", blurb: "Avoids early mornings while still covering key requirements.",
        rank: (a, b) => b.earliestStart - a.earliestStart || b.priority - a.priority || a.days - b.days },
    ];
    const plans = [];
    const seen = new Set();
    for (const goal of goals) {
      const pick = full.slice().sort(goal.rank).find((s) => !seen.has(s.signature));
      if (!pick) continue;
      seen.add(pick.signature);
      plans.push({ ...goal, ...pick });
    }
    return plans;
  }

  function describe(result) {
    const picks = result.picks.slice().sort((a, b) => a.info.code.localeCompare(b.info.code));
    const meetings = picks.flatMap((p) => (p.section.arranged ? [] : sectionMeetings(p.section)));
    const days = new Set(meetings.map((m) => m.day));
    let gapMinutes = 0;
    for (const d of days) {
      const ms = meetings.filter((m) => m.day === d).sort((a, b) => a.start - b.start);
      for (let i = 1; i < ms.length; i++) gapMinutes += Math.max(0, ms[i].start - ms[i - 1].end);
    }
    return {
      courses: picks.map((p) => ({
        code: p.info.code, title: p.info.course.title, credits: p.info.course.credits,
        group: p.info.group.name, required: p.info.required, section: p.section,
      })),
      credits: result.credits,
      priority: picks.reduce((s, p) => s + p.info.score, 0),
      days: days.size,
      daysList: DAY_ORDER.filter((d) => days.has(d)),
      earliestStart: meetings.length ? Math.min(...meetings.map((m) => m.start)) : null,
      latestEnd: meetings.length ? Math.max(...meetings.map((m) => m.end)) : null,
      gapMinutes,
      signature: picks.map((p) => p.info.code + "-" + p.section.id).join("|"),
    };
  }

  // Core and elective slots that round a semester out to the target credit load.
  function fillers(catalog, coreLeft, businessCodes, room, allowElectives) {
    const out = [];
    const cr = catalog.coreCredits;
    const covered = new Set(coreLeft.filter((s) => (s.satisfiedBy || []).some((c) => businessCodes.includes(c))).map((s) => s.id));
    const queue = coreLeft.filter((s) => !covered.has(s.id)).sort((a, b) => a.year - b.year);
    while (room >= cr && queue.length) {
      const s = queue.shift();
      out.push({ kind: "core", id: s.id, name: s.name, credits: cr });
      room -= cr;
    }
    // allowElectives: true for no cap, or the most elective credits to add.
    let cap = allowElectives === true ? Infinity : allowElectives || 0;
    while (room >= cr && cap > 0) {
      out.push({ kind: "elective", name: "General Elective", credits: cr });
      room -= cr;
      cap -= cr;
    }
    return out;
  }

  // ---------- Full plan ----------

  function plan(catalog, input) {
    const { term, constraints } = input;
    const standing = input.earnedCredits;
    const considered = coursesToConsider(catalog, input, term.season, standing);
    const schedules = buildSchedules(catalog, considered, constraints);
    const businessLeft = considered.status.groups.some((g) => g.left);
    for (const s of schedules) {
      const room = constraints.totalCredits - s.credits;
      s.fillers = fillers(catalog, considered.coreLeft, s.courses.map((c) => c.code), room, !considered.coreLeft.length);
      s.totalCredits = s.credits + s.fillers.reduce((a, f) => a + f.credits, 0);
    }
    const onlyFillers = !schedules.length
      ? fillers(catalog, considered.coreLeft, [], constraints.totalCredits, !considered.coreLeft.length)
      : [];
    return {
      status: considered.status,
      standing,
      considered,
      schedules,
      onlyFillers,
      businessLeft,
      roadmap: buildRoadmap(catalog, input),
    };
  }

  // Semester-by-semester simulation using the Fastest Track plan each term.
  // Time limits apply to the first semester only; future times aren't posted yet.
  function buildRoadmap(catalog, input) {
    const { constraints } = input;
    const relaxed = { ...constraints, daysOff: [], busy: [], earliest: 0, latest: 24 * 60 };
    const completed = input.completed.slice();
    const coreDone = input.coreDone.slice();
    let earned = input.earnedCredits;
    let term = input.term;
    const semesters = [];
    let stall = 0;

    for (let i = 0; i < 14; i++) {
      const sim = { ...input, completed, coreDone };
      const st = status(catalog, sim);
      const businessDone = st.groups.every((g) => !g.left);
      const coreLeft = st.core.filter((s) => !s.done);
      if (businessDone && !coreLeft.length && earned >= catalog.degreeCredits) break;

      const considered = coursesToConsider(catalog, sim, term.season, earned);
      const best = businessDone ? null : buildSchedules(catalog, considered, i === 0 ? constraints : relaxed)[0];
      const business = best ? best.courses : [];
      const busCredits = best ? best.credits : 0;
      // General electives only once the core is done, and only up to the degree total.
      const electiveCap = Math.max(0, catalog.degreeCredits - earned - busCredits);
      const fill = fillers(catalog, coreLeft, business.map((c) => c.code), constraints.totalCredits - busCredits, electiveCap);
      const credits = busCredits + fill.reduce((a, f) => a + f.credits, 0);

      semesters.push({ term: termLabel(term), standing: standingLabel(earned), business, fillers: fill, credits });
      business.forEach((c) => completed.push(c.code));
      fill.filter((f) => f.kind === "core").forEach((f) => coreDone.push(f.id));
      earned += credits;

      stall = !businessDone && !business.length ? stall + 1 : 0;
      if (stall >= 3 || credits === 0) break;
      term = nextTerm(term);
    }

    const st = status(catalog, { ...input, completed, coreDone });
    const unfinished = st.groups.filter((g) => g.left).map((g) => (g.choose ? `${g.left} more from ${g.name}` : g.courses.filter((c) => !g.done.includes(c)).join(", ")));
    const coreLeft = st.core.filter((s) => !s.done).map((s) => s.name);
    return {
      semesters,
      complete: !unfinished.length && !coreLeft.length && earned >= catalog.degreeCredits,
      unfinished, coreLeft,
      finalCredits: earned,
    };
  }

  const Planner = {
    DAY_ORDER, toMinutes, formatTime, termLabel, nextTerm, standingLabel, prereqText,
    requirementsFor, status, coursesToConsider, buildSchedules, buildRoadmap, plan, creditsOf,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Planner;
  else root.Planner = Planner;
})(typeof window !== "undefined" ? window : globalThis);
