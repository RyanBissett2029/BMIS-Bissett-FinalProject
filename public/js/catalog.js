// Course catalog for a sample AACSB-style School of Business.
// Structure and courses are modeled on a real undergraduate business catalog;
// section times are SAMPLE times generated below. Verify everything with your
// own school's catalog and schedule before registering.
//
// Course fields
//   prereqs:    each entry is a course code, or an array meaning "any one of these"
//   concurrent: prerequisites that may also be taken in the same semester
//   standing:   minimum earned credits (30 = sophomore, 60 = junior, 90 = senior)
//   terms:      semesters offered (default Fall and Spring)
//   demand:     offered "on sufficient demand"
//   intl / exp: counts as an International / Experiential course
//   sections:   number of sample sections (0 = arranged, no fixed meeting time)

(function () {
  "use strict";

  const STATS = ["BUSN 230", "MATH 321"];
  const BUS_MATH = ["MATH 114", "MATH 148", "MATH 157"];

  const list = [
    // ---------- Business math & statistics ----------
    ["MATH 114", "Mathematical Analysis for Business", 3, [], { sections: 3 }],
    ["MATH 148", "Survey of Calculus", 3, [], { sections: 3 }],
    ["MATH 157", "Calculus and Analytic Geometry I", 4, [], { sections: 3 }],
    ["MATH 321", "Statistics for Experimentalists", 3, ["MATH 157"], { standing: 30 }],
    ["BUSN 230", "Business Statistics", 3, [BUS_MATH], { sections: 3 }],

    // ---------- Lower-division business core ----------
    ["BUSN 111", "Business Computing", 2, [], { sections: 3 }],
    ["ACCT 260", "Principles of Accounting I", 3, [], { sections: 3 }],
    ["ACCT 261", "Principles of Accounting II", 3, ["ACCT 260"], { sections: 3, standing: 30 }],
    ["ECON 201", "Microeconomics", 3, [], { sections: 3 }],
    ["ECON 202", "Macroeconomics", 3, ["ECON 201"], { sections: 3 }],
    ["BMIS 235", "Management Information Systems", 3, [], { sections: 3 }],

    // ---------- Upper-division business core ----------
    ["BUSN 283", "Business Law", 3, [], { standing: 30 }],
    ["BFIN 320", "Principles of Finance", 3, ["ACCT 260", "ECON 201", STATS], { sections: 3 }],
    ["MGMT 350", "Principles of Management", 3, [], { standing: 30, sections: 3 }],
    ["MKTG 310", "Principles of Marketing", 3, ["ECON 201"], { sections: 3 }],
    ["OPER 340", "Operations Management", 3, [STATS], { sections: 3 }],
    ["BUSN 480", "Senior Seminar: Business Ethics", 3, [], { standing: 90 }],
    ["BUSN 481", "Strategic Management", 3, ["BFIN 320", "MGMT 350", "MKTG 310", "OPER 340"], { standing: 90 }],

    // ---------- Accounting ----------
    ["ACCT 311", "Data Analysis for Accountants", 3, ["ACCT 261", STATS], { standing: 60 }],
    ["ACCT 360", "Intermediate Financial Accounting I", 3, ["ACCT 261"], {}],
    ["ACCT 361", "Intermediate Financial Accounting II", 3, ["ACCT 360"], { concurrent: ["ACCT 360"] }],
    ["ACCT 362", "Accounting Information Systems", 3, ["ACCT 261", "BMIS 235"], { terms: ["Spring"], sections: 1 }],
    ["ACCT 363", "Cost Accounting", 3, ["ACCT 261"], {}],
    ["ACCT 365", "Federal Taxation I", 3, ["ACCT 260"], { terms: ["Fall"], sections: 1 }],
    ["ACCT 366", "Federal Taxation II", 3, ["ACCT 365"], { terms: ["Spring"], sections: 1 }],
    ["ACCT 460", "Advanced Financial Accounting", 3, ["ACCT 360", "ACCT 361"], { standing: 60, sections: 1 }],
    ["ACCT 464", "Auditing", 3, ["ACCT 360"], { standing: 60 }],

    // ---------- Finance ----------
    ["BFIN 322", "Intermediate Finance", 3, ["BFIN 320"], {}],
    ["BFIN 324", "Financial Modeling", 3, ["BFIN 320"], { sections: 1 }],
    ["BFIN 325", "Financial Institutions", 3, ["BFIN 320"], { demand: true, sections: 1 }],
    ["BFIN 327", "International Finance", 3, ["BFIN 320"], { intl: true, sections: 1 }],
    ["BFIN 367", "Financial Reporting and Analysis", 3, ["ACCT 260", "BFIN 320"], {}],
    ["BFIN 422", "Investment Analysis", 3, ["BFIN 322"], {}],
    ["BFIN 423", "Financial Management Cases", 3, ["BFIN 322"], { sections: 1 }],
    ["BFIN 424", "Real Estate Principles", 3, ["BFIN 320"], { demand: true, sections: 1 }],
    ["BFIN 426", "Mergers and Acquisitions", 3, ["BFIN 320"], { sections: 1 }],

    // ---------- Management & HR ----------
    ["MGMT 355", "International Management", 3, ["MGMT 350"], { intl: true }],
    ["MGMT 400", "Recruitment and Selection", 3, ["MGMT 350"], { standing: 60, terms: ["Fall"], sections: 1 }],
    ["MGMT 405", "Compensation and Performance Appraisal", 3, ["MGMT 350"], { terms: ["Spring"], sections: 1 }],
    ["MGMT 410", "Training and Organizational Development", 3, ["MGMT 350"], { terms: ["Fall"], sections: 1 }],
    ["MGMT 415", "Employment Law and Labor Relations", 3, ["MGMT 350"], { terms: ["Spring"], sections: 1 }],

    // ---------- Marketing ----------
    ["MKTG 315", "Consumer Behavior", 3, ["MKTG 310"], {}],
    ["MKTG 318", "Social Media Marketing", 3, ["MKTG 310"], { standing: 60, sections: 1 }],
    ["MKTG 319", "Content Marketing", 3, ["MKTG 310"], { standing: 60, sections: 1 }],
    ["MKTG 330", "Marketing Research", 3, ["MKTG 310", STATS], { standing: 60 }],
    ["MKTG 342", "Graphic Design", 3, [], { sections: 1 }],
    ["MKTG 402", "Marketing Communications", 3, ["MKTG 310"], { sections: 1 }],
    ["MKTG 410", "Digital Marketing & Analytics", 3, ["MKTG 310"], { standing: 60 }],
    ["MKTG 415", "New Product Development", 3, ["MKTG 310"], { standing: 60, demand: true, sections: 1 }],
    ["MKTG 417", "International Marketing", 3, ["MKTG 310"], { intl: true, sections: 1 }],
    ["MKTG 418", "Professional Sales & Storytelling", 3, ["MKTG 310"], { exp: true, sections: 1 }],
    ["MKTG 419", "Marketing Strategies", 3, ["MKTG 310", "MKTG 315", "MKTG 330"], {}],
    ["MKTG 421", "Advanced Marketing Analytics", 3, ["MKTG 330"], { terms: ["Spring"], sections: 1 }],

    // ---------- Operations & Supply Chain ----------
    ["OPER 345", "Service Operations", 3, ["OPER 340"], { standing: 60, terms: ["Spring"], sections: 1 }],
    ["OPER 346", "Project Management", 3, ["OPER 340"], { standing: 60, terms: ["Spring"], sections: 1 }],
    ["OPER 347", "Lean Thinking", 3, ["OPER 340"], { standing: 60, terms: ["Fall"], sections: 1 }],
    ["OPER 348", "Quality Management and International Standards", 3, ["OPER 340"], { standing: 60, terms: ["Fall"], sections: 1 }],
    ["OPER 440", "Global Operations and Supply Chain Management", 3, ["OPER 340"], { standing: 60, intl: true }],

    // ---------- Information Systems & Analytics ----------
    ["BMIS 301", "Systems Analysis & Design with Programming", 3, ["BMIS 235"], {}],
    ["BMIS 302", "Database Management & Analysis", 3, ["BMIS 235"], {}],
    ["BMIS 342", "Data Analytics for Business", 3, ["BMIS 301"], { sections: 1 }],
    ["BMIS 443", "Techniques for Web and Mobile-based Business", 3, ["BMIS 235"], { terms: ["Spring"], sections: 1 }],
    ["BMIS 445", "Analytics Practicum", 3, ["BMIS 235"], { terms: ["Fall"], exp: true, sections: 1 }],
    ["BMIS 447", "Applied AI in Business", 3, ["BMIS 301", "BMIS 302"], { sections: 1 }],
    ["BMIS 489", "Special Topics Seminar in MIS", 3, ["BMIS 235"], { demand: true, sections: 1 }],

    // ---------- Entrepreneurship ----------
    ["BENT 490", "Creativity, Innovation, and Entrepreneurship", 3, [], { standing: 30 }],
    ["BENT 491", "Creating New Ventures", 3, ["BENT 490"], { standing: 60, terms: ["Spring"], sections: 1 }],
    ["BENT 492", "Technology Entrepreneurship", 3, ["BENT 490"], { standing: 60, terms: ["Fall"], sections: 1 }],
    ["BENT 493", "Social Entrepreneurship", 3, ["BENT 490"], { terms: ["Spring"], sections: 1 }],
    ["BUSN 470", "Multidisciplinary Action Projects", 3, [], { standing: 60, exp: true, sections: 1 }],
    ["BUSN 494", "Small Business Consulting", 3, ["ACCT 260", "MKTG 310"], { standing: 60, exp: true, sections: 1 }],
    ["BUSN 497", "Business Internship", 3, [], { standing: 60, exp: true, sections: 0 }],

    // ---------- Economics ----------
    ["ECON 301", "Intermediate Microeconomics", 3, ["ECON 201", BUS_MATH], { sections: 1 }],
    ["ECON 302", "Intermediate Macroeconomics", 3, ["ECON 202"], { sections: 1 }],
    ["ECON 303", "Game Theory and Economic Applications", 3, ["ECON 201"], { sections: 1 }],
    ["ECON 311", "Global Economic Issues", 3, ["ECON 202"], { terms: ["Spring"], intl: true, sections: 1 }],
    ["ECON 320", "Economics of Sports", 3, ["ECON 201"], { sections: 1 }],
    ["ECON 321", "International Economics", 3, ["ECON 202"], { terms: ["Fall"], intl: true, sections: 1 }],
    ["ECON 322", "Work, Wages, and Inequality", 3, ["ECON 201"], { sections: 1 }],
    ["ECON 324", "Economics of Environmental Protection", 3, ["ECON 201"], { sections: 1 }],
    ["ECON 325", "Public Finance", 3, ["ECON 201"], { sections: 1 }],
    ["ECON 330", "Antitrust Policy and Regulation", 3, ["ECON 201"], { standing: 30, sections: 1 }],
    ["ECON 333", "Health Economics", 3, ["ECON 201"], { sections: 1 }],
    ["ECON 351", "Managerial Economics", 3, ["ECON 201", STATS], { sections: 1 }],
    ["ECON 352", "Money and Banking", 3, ["ECON 202"], {}],
    ["ECON 355", "Regression Analysis", 3, [STATS], {}],

    // ---------- Political science (Law & Public Policy options) ----------
    ["POLS 303", "Constitutional Law, Civil Liberty, and Rights", 3, [], { sections: 1 }],
    ["POLS 321", "Politics and Public Administration", 3, [], { sections: 1 }],
    ["POLS 323", "Constitutional Law: Institutional Powers", 3, [], { sections: 1 }],
  ];

  // ---------- Sample section times ----------
  // Deterministic, so the same course always gets the same sample times.
  const SLOTS = [
    ["MWF", "08:00", "08:50"], ["TR", "08:00", "09:15"], ["MWF", "09:00", "09:50"], ["TR", "09:25", "10:40"],
    ["MWF", "10:00", "10:50"], ["TR", "10:50", "12:05"], ["MWF", "11:00", "11:50"], ["MWF", "12:00", "12:50"],
    ["TR", "13:15", "14:30"], ["MWF", "13:00", "13:50"], ["MW", "14:00", "15:15"], ["TR", "14:40", "15:55"],
    ["MW", "15:30", "16:45"], ["TR", "16:05", "17:20"], ["MW", "17:30", "18:45"], ["TR", "17:30", "18:45"],
  ];
  function hash(s) {
    let h = 7;
    for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
  }
  function makeSections(code, count) {
    const out = [];
    const start = hash(code) % SLOTS.length;
    const step = 5; // spread sections across the day
    for (let i = 0; i < count; i++) {
      const [days, s, e] = SLOTS[(start + i * step) % SLOTS.length];
      out.push({ id: String(i + 1).padStart(2, "0"), days, start: s, end: e });
    }
    return out;
  }

  const courses = {};
  for (const [code, title, credits, prereqs, o] of list) {
    courses[code] = {
      title, credits, prereqs,
      concurrent: o.concurrent || [],
      standing: o.standing || 0,
      terms: o.terms || ["Fall", "Spring"],
      demand: !!o.demand,
      intl: !!o.intl,
      exp: !!o.exp,
      sections: makeSections(code, o.sections ?? 2),
    };
  }

  // Requirement groups: no `choose` means take every course; `choose: n` means
  // pick n courses from the list. `limit` rejects combinations the catalog forbids.
  const subjectOf = (c) => c.split(" ")[0];

  window.CATALOG = {
    school: "Sample School of Business",
    courses,
    degreeCredits: 128,

    // Required of every business student
    common: [
      { id: "math", name: "Business Math", choose: 1, courses: BUS_MATH },
      { id: "lower", name: "Lower-Division Business Core",
        courses: ["BUSN 111", "ACCT 260", "ACCT 261", "ECON 201", "ECON 202", "BMIS 235"],
        note: "Minimum 2.00 GPA in these courses, with no grade below C-." },
      { id: "stats", name: "Statistics", choose: 1, courses: STATS },
      { id: "upper", name: "Upper-Division Business Core",
        courses: ["BUSN 283", "BFIN 320", "MGMT 350", "MKTG 310", "OPER 340", "BUSN 480", "BUSN 481"] },
    ],

    majors: {
      ACCT: {
        name: "Accounting",
        groups: [
          { id: "acct", name: "Accounting Major",
            courses: ["ACCT 311", "ACCT 360", "ACCT 361", "ACCT 363", "ACCT 365", "ACCT 464"] },
          { id: "acct-el", name: "Accounting Elective", choose: 1, courses: ["ACCT 362", "ACCT 366", "ACCT 460"] },
        ],
      },
      MKTG: {
        name: "Marketing",
        groups: [
          { id: "mktg", name: "Marketing Major", courses: ["MKTG 315", "MKTG 330", "MKTG 410", "MKTG 419"] },
          { id: "mktg-el", name: "Marketing Electives", choose: 3,
            courses: ["MKTG 318", "MKTG 319", "MKTG 342", "MKTG 402", "MKTG 415", "MKTG 418", "MKTG 421",
                      "ECON 355", "BUSN 470", "BUSN 497"],
            note: "Only one elective may be outside MKTG.",
            limit: (codes) => codes.filter((c) => subjectOf(c) !== "MKTG").length <= 1 },
        ],
      },
      BADM: {
        name: "Business Administration",
        needsConcentration: true,
        // Added on top of the concentration: one Broadening course and one
        // International or Experiential course.
        extras: true,
      },
    },

    concentrations: {
      FIN: { name: "Finance", groups: [
        { id: "fin", name: "Finance Concentration", courses: ["BFIN 322", "BFIN 367", "BFIN 422", "BFIN 423"] },
        { id: "fin-el", name: "Finance Elective", choose: 1, courses: ["BFIN 324", "BFIN 325", "BFIN 327", "BFIN 424", "BFIN 426"] },
      ] },
      MIS: { name: "Management Information Systems", groups: [
        { id: "mis", name: "MIS Concentration", courses: ["BMIS 301", "BMIS 302"] },
        { id: "mis-a", name: "MIS Applied Course", choose: 1, courses: ["BMIS 443", "BMIS 445"] },
        { id: "mis-b", name: "MIS Advanced Topic", choose: 1, courses: ["BMIS 447", "BMIS 489"] },
      ] },
      BAN: { name: "Business Analytics", groups: [
        { id: "ban", name: "Business Analytics Concentration",
          courses: ["BMIS 301", "BMIS 302", "BMIS 342", "ECON 355", "BMIS 445"] },
      ] },
      HRM: { name: "Human Resource Management", groups: [
        { id: "hrm", name: "HR Management Concentration", courses: ["MGMT 400", "MGMT 405", "MGMT 410", "MGMT 415"] },
      ] },
      ENT: { name: "Entrepreneurship and Innovation", groups: [
        { id: "ent", name: "Entrepreneurship Concentration", courses: ["BENT 490", "BENT 491"] },
        { id: "ent-a", name: "Entrepreneurship Focus", choose: 1, courses: ["BENT 492", "BENT 493"] },
        { id: "ent-b", name: "Applied Venture Experience", choose: 1, courses: ["BUSN 470", "BUSN 494", "BMIS 443"] },
      ] },
      OSCM: { name: "Operations and Supply Chain Management", groups: [
        { id: "oscm-a", name: "Operations Courses", choose: 2, courses: ["OPER 345", "OPER 346", "OPER 347", "OPER 348"] },
        { id: "oscm-b", name: "Operations Elective", choose: 1,
          courses: ["MKTG 415", "BFIN 327", "BMIS 302", "OPER 345", "OPER 346", "OPER 347", "OPER 348"] },
        { id: "oscm", name: "Operations Capstone", courses: ["OPER 440"] },
      ] },
      ECON: { name: "Economics", groups: [
        { id: "econ-macro", name: "Macroeconomics Option", choose: 1, courses: ["ECON 302", "ECON 352"] },
        { id: "econ-micro", name: "Microeconomics Option", choose: 1, courses: ["ECON 301", "ECON 351"] },
        { id: "econ", name: "Economics Concentration", courses: ["ECON 355"] },
        { id: "econ-app", name: "Applied Microeconomics", choose: 1,
          courses: ["ECON 320", "ECON 322", "ECON 324", "ECON 325", "ECON 330", "ECON 333"] },
        { id: "econ-el", name: "Upper-Division Economics Elective", choose: 1,
          courses: ["ECON 303", "ECON 311", "ECON 321", "ECON 302", "ECON 352", "ECON 301", "ECON 351",
                    "ECON 320", "ECON 322", "ECON 324", "ECON 325", "ECON 330", "ECON 333"] },
      ] },
      LPP: { name: "Law and Public Policy", groups: [
        { id: "lpp", name: "Law and Public Policy Courses", choose: 4,
          courses: ["ACCT 365", "ECON 322", "ECON 325", "ECON 330", "ECON 352", "BFIN 426", "MGMT 415",
                    "POLS 303", "POLS 321", "POLS 323"],
          note: "No more than two courses from one department.",
          limit: (codes) => {
            const n = {};
            for (const c of codes) n[subjectOf(c)] = (n[subjectOf(c)] || 0) + 1;
            return Object.values(n).every((x) => x <= 2);
          } },
      ] },
    },

    // Subjects whose 300/400-level courses count as a Broadening course
    broadeningSubjects: ["ACCT", "BFIN", "BMIS", "MGMT", "MKTG", "OPER", "BENT", "ECON", "BUSN"],

    // University general-education core: categories, not specific courses.
    // `satisfiedBy` lists business courses that also fulfill the category.
    core: [
      { id: "fys", name: "First-Year Seminar", year: 1 },
      { id: "wri", name: "Writing", year: 1 },
      { id: "rea", name: "Reasoning", year: 1 },
      { id: "com", name: "Communication & Speech", year: 1 },
      { id: "sci", name: "Scientific Inquiry", year: 1 },
      { id: "phi", name: "Philosophy of Human Nature", year: 1 },
      { id: "rel", name: "Christianity & Catholic Traditions", year: 1 },
      { id: "mat", name: "Mathematics", year: 1, satisfiedBy: BUS_MATH },
      { id: "eth", name: "Ethics", year: 2 },
      { id: "wrl", name: "World or Comparative Religion", year: 2 },
      { id: "art", name: "Fine Arts & Design", year: 2 },
      { id: "his", name: "History", year: 2 },
      { id: "lit", name: "Literature", year: 2 },
      { id: "soc", name: "Social & Behavioral Sciences", year: 2, satisfiedBy: ["ECON 201"] },
      { id: "int", name: "Core Integration Seminar", year: 4, satisfiedBy: ["BUSN 480"] },
    ],
    coreCredits: 3,
  };
})();
