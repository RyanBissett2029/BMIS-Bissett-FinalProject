// Planning engine: no DOM access here, so it can be tested in Node.
(function (root) {
  "use strict";

  const DAY_ORDER = ["M", "T", "W", "R", "F"];

  function toMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  }

  function formatTime(hhmm) {
    const mins = typeof hhmm === "number" ? hhmm : toMinutes(hhmm);
    let h = Math.floor(mins / 60);
    const m = mins % 60;
    const suffix = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")}${suffix}`;
  }

  function nextTerm(term) {
    return term.season === "Fall"
      ? { season: "Spring", year: term.year + 1 }
      : { season: "Fall", year: term.year };
  }

  function termLabel(term) {
    return `${term.season} ${term.year}`;
  }

  // ---------- Requirements ----------

  function requirementsFor(catalog, majorKey) {
    const major = catalog.majors[majorKey];
    const required = [...catalog.core.foundation, ...catalog.core.upper, ...major.required];
    const electives = major.electives.filter((c) => !required.includes(c));
    return { major, required, electives, electivesNeeded: major.electivesNeeded };
  }

  function progress(catalog, majorKey, completed) {
    const req = requirementsFor(catalog, majorKey);
    const done = new Set(completed);
    const groups = [
      { name: "Business Foundation", courses: catalog.core.foundation },
      { name: "Business Core", courses: catalog.core.upper },
      { name: `${req.major.name} Major`, courses: req.major.required },
    ].map((g) => ({ ...g, done: g.courses.filter((c) => done.has(c)) }));

    const electivesDone = req.electives.filter((c) => done.has(c));
    groups.push({
      name: `${req.major.name} Electives`,
      courses: req.electives,
      done: electivesDone.slice(0, req.electivesNeeded),
      needed: req.electivesNeeded,
    });
    return groups;
  }

  // What the student still has to take. Electives stay "open" until enough are done.
  function remaining(catalog, majorKey, completed) {
    const req = requirementsFor(catalog, majorKey);
    const done = new Set(completed);
    const requiredLeft = req.required.filter((c) => !done.has(c));
    const electivesDone = req.electives.filter((c) => done.has(c)).length;
    const electivesLeft = Math.max(0, req.electivesNeeded - electivesDone);
    const electiveOptions = electivesLeft > 0 ? req.electives.filter((c) => !done.has(c)) : [];
    return { requiredLeft, electivesLeft, electiveOptions };
  }

  // ---------- Prerequisite graph ----------

  // For each course, how long is the longest prerequisite chain that still
  // depends on it, and how many still-needed courses does it unlock?
  function dependencyStats(catalog, needed) {
    const neededSet = new Set(needed);
    const children = {};
    for (const code of needed) {
      for (const p of catalog.courses[code].prereqs) {
        (children[p] = children[p] || []).push(code);
      }
    }
    const depthMemo = {};
    function depth(code) {
      if (code in depthMemo) return depthMemo[code];
      const kids = (children[code] || []).filter((k) => neededSet.has(k));
      depthMemo[code] = kids.length ? 1 + Math.max(...kids.map(depth)) : 0;
      return depthMemo[code];
    }
    function descendants(code, seen = new Set()) {
      for (const k of children[code] || []) {
        if (!seen.has(k)) { seen.add(k); descendants(k, seen); }
      }
      return seen;
    }
    const stats = {};
    for (const code of needed) {
      stats[code] = { depth: depth(code), unlocks: [...descendants(code)].filter((d) => neededSet.has(d)) };
    }
    return stats;
  }

  function missingPrereqs(catalog, code, done) {
    return catalog.courses[code].prereqs.filter((p) => !done.has(p));
  }

  // ---------- Courses to consider ----------

  function coursesToConsider(catalog, majorKey, completed, season) {
    const done = new Set(completed);
    const rem = remaining(catalog, majorKey, completed);
    const needed = [...rem.requiredLeft, ...rem.electiveOptions];
    const stats = dependencyStats(catalog, needed);

    const eligible = [];
    const blocked = [];
    for (const code of needed) {
      const course = catalog.courses[code];
      const isElective = !rem.requiredLeft.includes(code);
      const missing = missingPrereqs(catalog, code, done);
      const offered = course.terms.includes(season);
      const s = stats[code];
      const info = { code, course, isElective, depth: s.depth, unlocks: s.unlocks, missing, offered };

      if (missing.length === 0 && offered) {
        info.score = priorityScore(info, season);
        info.reasons = reasonsFor(info, season);
        eligible.push(info);
      } else {
        info.reasons = [];
        if (missing.length) info.reasons.push(`Needs ${missing.join(", ")}`);
        if (!offered) info.reasons.push(`Not offered in ${season}`);
        blocked.push(info);
      }
    }
    eligible.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
    blocked.sort((a, b) => a.missing.length - b.missing.length || a.code.localeCompare(b.code));
    return { eligible, blocked, electivesLeft: rem.electivesLeft };
  }

  function levelOf(code) {
    return parseInt(code.split(" ")[1], 10) || 0;
  }

  function priorityScore(info, season) {
    const onlyThisTerm = info.course.terms.length === 1 && info.course.terms[0] === season;
    return (
      info.depth * 10 +
      info.unlocks.length * 3 +
      (info.isElective ? 0 : 5) +
      (onlyThisTerm ? 4 : 0) +
      (500 - levelOf(info.code)) / 100
    );
  }

  function reasonsFor(info, season) {
    const r = [];
    if (info.depth >= 2) r.push(`Starts a ${info.depth + 1}-course chain`);
    if (info.unlocks.length) r.push(`Unlocks ${info.unlocks.length} course${info.unlocks.length > 1 ? "s" : ""}`);
    if (info.course.terms.length === 1) r.push(`${season} only`);
    r.push(info.isElective ? "Major elective" : "Required");
    return r;
  }

  // ---------- Schedule building ----------

  function sectionMeetings(section) {
    const start = toMinutes(section.start);
    const end = toMinutes(section.end);
    return section.days.split("").map((day) => ({ day, start, end }));
  }

  function overlaps(a, b) {
    return a.day === b.day && a.start < b.end && b.start < a.end;
  }

  function sectionFits(section, constraints) {
    const meetings = sectionMeetings(section);
    return meetings.every((m) => {
      if (constraints.daysOff.includes(m.day)) return false;
      if (m.start < constraints.earliest || m.end > constraints.latest) return false;
      return !constraints.busy.some((b) => overlaps(m, b));
    });
  }

  // Enumerate valid schedules (each course in a non-conflicting section)
  // up to the credit target, then rank them for several goals.
  function buildSchedules(catalog, candidates, electivesLeft, constraints) {
    const maxCredits = constraints.maxCredits;
    const options = candidates
      .slice(0, 14)
      .map((c) => ({ ...c, sections: c.course.sections.filter((s) => sectionFits(s, constraints)) }))
      .filter((c) => c.sections.length);

    const results = [];
    const LIMIT = 40000;

    function dfs(i, chosen, meetings, credits, electives) {
      if (results.length >= LIMIT) return;
      if (i === options.length) {
        if (chosen.length) results.push({ picks: chosen.slice(), credits });
        return;
      }
      const opt = options[i];
      const cr = opt.course.credits;
      const electiveOk = !opt.isElective || electives < electivesLeft;
      if (credits + cr <= maxCredits && electiveOk) {
        for (const sec of opt.sections) {
          const ms = sectionMeetings(sec);
          if (ms.some((m) => meetings.some((x) => overlaps(m, x)))) continue;
          chosen.push({ info: opt, section: sec });
          dfs(i + 1, chosen, meetings.concat(ms), credits + cr, electives + (opt.isElective ? 1 : 0));
          chosen.pop();
        }
      }
      dfs(i + 1, chosen, meetings, credits, electives);
    }
    dfs(0, [], [], 0, 0);

    if (!results.length) return [];
    const bestCredits = Math.max(...results.map((r) => r.credits));
    const full = results.filter((r) => r.credits === bestCredits).map((r) => describe(r));

    const goals = [
      {
        key: "fastest",
        name: "Fastest Track",
        blurb: "Prioritizes prerequisites and Fall/Spring-only courses so you graduate on time.",
        rank: (a, b) => b.priority - a.priority || a.days - b.days,
      },
      {
        key: "compact",
        name: "Compact Week",
        blurb: "Packs your classes into the fewest days on campus.",
        rank: (a, b) => a.days - b.days || a.gapMinutes - b.gapMinutes || b.priority - a.priority,
      },
      {
        key: "late",
        name: "Sleep-In Schedule",
        blurb: "Avoids early mornings while still covering key requirements.",
        rank: (a, b) => b.earliestStart - a.earliestStart || b.priority - a.priority || a.days - b.days,
      },
    ];

    const plans = [];
    const seen = new Set();
    for (const goal of goals) {
      const pick = full.slice().sort(goal.rank).find((s) => !seen.has(s.signature));
      if (!pick) continue; // fewer distinct schedules than goals
      seen.add(pick.signature);
      plans.push({ ...goal, ...pick });
    }
    return plans;
  }

  function describe(result) {
    const picks = result.picks.slice().sort((a, b) => a.info.code.localeCompare(b.info.code));
    const meetings = picks.flatMap((p) => sectionMeetings(p.section));
    const days = new Set(meetings.map((m) => m.day));
    let gapMinutes = 0;
    for (const d of days) {
      const dayMeets = meetings.filter((m) => m.day === d).sort((a, b) => a.start - b.start);
      for (let i = 1; i < dayMeets.length; i++) gapMinutes += Math.max(0, dayMeets[i].start - dayMeets[i - 1].end);
    }
    return {
      courses: picks.map((p) => ({
        code: p.info.code,
        title: p.info.course.title,
        credits: p.info.course.credits,
        isElective: p.info.isElective,
        section: p.section,
      })),
      credits: result.credits,
      priority: picks.reduce((s, p) => s + p.info.score, 0),
      days: days.size,
      daysList: DAY_ORDER.filter((d) => days.has(d)),
      earliestStart: Math.min(...meetings.map((m) => m.start)),
      latestEnd: Math.max(...meetings.map((m) => m.end)),
      gapMinutes,
      signature: picks.map((p) => p.info.code + "-" + p.section.id).join("|"),
    };
  }

  // ---------- Full plan ----------

  function plan(catalog, input) {
    const { majorKey, completed, term, constraints } = input;
    const considered = coursesToConsider(catalog, majorKey, completed, term.season);
    const schedules = buildSchedules(catalog, considered.eligible, considered.electivesLeft, constraints);
    const roadmap = buildRoadmap(catalog, majorKey, completed, term, constraints);
    return {
      progress: progress(catalog, majorKey, completed),
      considered,
      schedules,
      roadmap,
    };
  }

  // Simulate semester by semester using the "Fastest Track" plan each term.
  // Your time limits apply to the first semester only; later terms only use
  // your credit load, since future section times aren't known yet.
  function buildRoadmap(catalog, majorKey, completed, startTerm, constraints) {
    const relaxed = { maxCredits: constraints.maxCredits, daysOff: [], busy: [], earliest: 0, latest: 24 * 60 };
    const done = completed.slice();
    const semesters = [];
    let term = startTerm;
    let emptyStreak = 0;

    for (let i = 0; i < 12; i++) {
      const rem = remaining(catalog, majorKey, done);
      if (!rem.requiredLeft.length && !rem.electivesLeft) break;
      const c = coursesToConsider(catalog, majorKey, done, term.season);
      const schedules = buildSchedules(catalog, c.eligible, c.electivesLeft, i === 0 ? constraints : relaxed);
      const best = schedules[0];
      if (best) {
        semesters.push({ term: termLabel(term), courses: best.courses, credits: best.credits });
        best.courses.forEach((x) => done.push(x.code));
        emptyStreak = 0;
      } else {
        semesters.push({ term: termLabel(term), courses: [], credits: 0 });
        if (++emptyStreak >= 2) break;
      }
      term = nextTerm(term);
    }

    const rem = remaining(catalog, majorKey, done);
    const complete = !rem.requiredLeft.length && !rem.electivesLeft;
    return {
      semesters,
      complete,
      unfinished: rem.requiredLeft,
      electivesUnfinished: rem.electivesLeft,
    };
  }

  const Planner = {
    DAY_ORDER, toMinutes, formatTime, termLabel, nextTerm,
    requirementsFor, progress, remaining, coursesToConsider, buildSchedules, buildRoadmap, plan,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Planner;
  else root.Planner = Planner;
})(typeof window !== "undefined" ? window : globalThis);
