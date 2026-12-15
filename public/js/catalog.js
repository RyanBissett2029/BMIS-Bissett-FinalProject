// Sample business-school catalog.
// Replace these courses, sections and requirements with your school's real data.
// Times are 24-hour "HH:MM". Days use M T W R F (R = Thursday).

window.CATALOG = {
  school: "Sample College of Business",

  courses: {
    // ---- Business foundation (lower division) ----
    "BUS 101":  { title: "Introduction to Business", credits: 3, prereqs: [], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "09:00", end: "09:50" }, { id: "02", days: "TR", start: "11:00", end: "12:15" }] },
    "MATH 140": { title: "Business Calculus", credits: 3, prereqs: [], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "08:00", end: "08:50" }, { id: "02", days: "TR", start: "14:00", end: "15:15" }] },
    "ECON 201": { title: "Principles of Microeconomics", credits: 3, prereqs: [], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "10:00", end: "10:50" }, { id: "02", days: "TR", start: "09:30", end: "10:45" }] },
    "ECON 202": { title: "Principles of Macroeconomics", credits: 3, prereqs: ["ECON 201"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "11:00", end: "11:50" }, { id: "02", days: "TR", start: "15:30", end: "16:45" }] },
    "ACCT 201": { title: "Financial Accounting", credits: 3, prereqs: [], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "13:00", end: "13:50" }, { id: "02", days: "TR", start: "08:00", end: "09:15" }] },
    "ACCT 202": { title: "Managerial Accounting", credits: 3, prereqs: ["ACCT 201"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "14:00", end: "14:50" }, { id: "02", days: "TR", start: "12:30", end: "13:45" }] },
    "STAT 200": { title: "Business Statistics", credits: 3, prereqs: ["MATH 140"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "10:00", end: "10:50" }, { id: "02", days: "TR", start: "14:00", end: "15:15" }] },
    "BMIS 235": { title: "Introduction to Information Systems", credits: 3, prereqs: [], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "09:30", end: "10:45" }, { id: "02", days: "MW", start: "15:00", end: "16:15" }] },
    "BUS 250":  { title: "Business Communication", credits: 3, prereqs: ["BUS 101"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "12:00", end: "12:50" }, { id: "02", days: "TR", start: "11:00", end: "12:15" }] },

    // ---- Upper-division business core ----
    "BLAW 301": { title: "Legal Environment of Business", credits: 3, prereqs: ["BUS 101"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "12:30", end: "13:45" }, { id: "02", days: "MW", start: "17:30", end: "18:45" }] },
    "FIN 301":  { title: "Corporate Finance", credits: 3, prereqs: ["ACCT 201", "STAT 200"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "09:00", end: "09:50" }, { id: "02", days: "TR", start: "15:30", end: "16:45" }] },
    "MKTG 301": { title: "Principles of Marketing", credits: 3, prereqs: ["ECON 201"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "11:00", end: "11:50" }, { id: "02", days: "TR", start: "09:30", end: "10:45" }] },
    "MGMT 301": { title: "Organizational Behavior", credits: 3, prereqs: ["BUS 101"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "13:00", end: "13:50" }, { id: "02", days: "TR", start: "11:00", end: "12:15" }] },
    "OPS 330":  { title: "Operations Management", credits: 3, prereqs: ["STAT 200"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "08:00", end: "09:15" }, { id: "02", days: "MW", start: "14:00", end: "15:15" }] },
    "BUS 490":  { title: "Strategic Management (Capstone)", credits: 3, prereqs: ["FIN 301", "MKTG 301", "MGMT 301", "OPS 330"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "14:00", end: "15:15" }, { id: "02", days: "MW", start: "10:00", end: "11:15" }] },

    // ---- Accounting ----
    "ACCT 301": { title: "Intermediate Accounting I", credits: 3, prereqs: ["ACCT 202"], terms: ["Fall"],
      sections: [{ id: "01", days: "MWF", start: "10:00", end: "10:50" }] },
    "ACCT 302": { title: "Intermediate Accounting II", credits: 3, prereqs: ["ACCT 301"], terms: ["Spring"],
      sections: [{ id: "01", days: "MWF", start: "10:00", end: "10:50" }] },
    "ACCT 330": { title: "Cost Accounting", credits: 3, prereqs: ["ACCT 202"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "12:30", end: "13:45" }] },
    "ACCT 340": { title: "Federal Income Taxation", credits: 3, prereqs: ["ACCT 202"], terms: ["Fall"],
      sections: [{ id: "01", days: "TR", start: "09:30", end: "10:45" }] },
    "ACCT 410": { title: "Auditing", credits: 3, prereqs: ["ACCT 302"], terms: ["Fall"],
      sections: [{ id: "01", days: "MW", start: "14:00", end: "15:15" }] },
    "ACCT 420": { title: "Accounting Information Systems", credits: 3, prereqs: ["ACCT 202", "BMIS 235"], terms: ["Spring"],
      sections: [{ id: "01", days: "TR", start: "14:00", end: "15:15" }] },
    "ACCT 430": { title: "Advanced Accounting", credits: 3, prereqs: ["ACCT 302"], terms: ["Spring"],
      sections: [{ id: "01", days: "MW", start: "12:30", end: "13:45" }] },

    // ---- Finance ----
    "FIN 320":  { title: "Investments", credits: 3, prereqs: ["FIN 301"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "12:00", end: "12:50" }, { id: "02", days: "TR", start: "17:00", end: "18:15" }] },
    "FIN 340":  { title: "Financial Modeling", credits: 3, prereqs: ["FIN 301"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "12:30", end: "13:45" }] },
    "FIN 350":  { title: "Money and Banking", credits: 3, prereqs: ["ECON 202"], terms: ["Fall"],
      sections: [{ id: "01", days: "MWF", start: "14:00", end: "14:50" }] },
    "FIN 410":  { title: "International Finance", credits: 3, prereqs: ["FIN 301", "ECON 202"], terms: ["Spring"],
      sections: [{ id: "01", days: "MW", start: "15:30", end: "16:45" }] },
    "FIN 430":  { title: "Derivatives and Risk Management", credits: 3, prereqs: ["FIN 320"], terms: ["Spring"],
      sections: [{ id: "01", days: "TR", start: "09:30", end: "10:45" }] },
    "FIN 450":  { title: "Portfolio Management", credits: 3, prereqs: ["FIN 320"], terms: ["Fall"],
      sections: [{ id: "01", days: "TR", start: "15:30", end: "16:45" }] },

    // ---- Marketing ----
    "MKTG 310": { title: "Consumer Behavior", credits: 3, prereqs: ["MKTG 301"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "09:00", end: "09:50" }, { id: "02", days: "TR", start: "12:30", end: "13:45" }] },
    "MKTG 320": { title: "Marketing Research", credits: 3, prereqs: ["MKTG 301", "STAT 200"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "11:00", end: "12:15" }] },
    "MKTG 330": { title: "Digital Marketing", credits: 3, prereqs: ["MKTG 301"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MW", start: "12:30", end: "13:45" }, { id: "02", days: "TR", start: "17:00", end: "18:15" }] },
    "MKTG 340": { title: "Professional Selling", credits: 3, prereqs: ["MKTG 301"], terms: ["Spring"],
      sections: [{ id: "01", days: "MW", start: "14:00", end: "15:15" }] },
    "MKTG 420": { title: "Brand Management", credits: 3, prereqs: ["MKTG 310"], terms: ["Fall"],
      sections: [{ id: "01", days: "TR", start: "14:00", end: "15:15" }] },
    "MKTG 490": { title: "Marketing Strategy", credits: 3, prereqs: ["MKTG 310", "MKTG 320"], terms: ["Spring"],
      sections: [{ id: "01", days: "TR", start: "09:30", end: "10:45" }] },

    // ---- Management ----
    "MGMT 310": { title: "Human Resource Management", credits: 3, prereqs: ["MGMT 301"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "11:00", end: "11:50" }, { id: "02", days: "TR", start: "15:30", end: "16:45" }] },
    "MGMT 320": { title: "Leadership", credits: 3, prereqs: ["MGMT 301"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "09:30", end: "10:45" }] },
    "MGMT 330": { title: "Entrepreneurship", credits: 3, prereqs: ["MGMT 301", "ACCT 201"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MW", start: "17:30", end: "18:45" }] },
    "MGMT 340": { title: "Negotiation", credits: 3, prereqs: ["MGMT 301"], terms: ["Spring"],
      sections: [{ id: "01", days: "TR", start: "12:30", end: "13:45" }] },
    "MGMT 410": { title: "International Management", credits: 3, prereqs: ["MGMT 301"], terms: ["Fall"],
      sections: [{ id: "01", days: "MWF", start: "10:00", end: "10:50" }] },
    "MGMT 450": { title: "Managing Organizational Change", credits: 3, prereqs: ["MGMT 310"], terms: ["Spring"],
      sections: [{ id: "01", days: "MW", start: "14:00", end: "15:15" }] },

    // ---- Business Management Information Systems ----
    "BMIS 310": { title: "Database Management", credits: 3, prereqs: ["BMIS 235"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "11:00", end: "12:15" }, { id: "02", days: "MW", start: "12:30", end: "13:45" }] },
    "BMIS 320": { title: "Systems Analysis and Design", credits: 3, prereqs: ["BMIS 235"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "MWF", start: "13:00", end: "13:50" }] },
    "BMIS 330": { title: "Web Development for Business", credits: 3, prereqs: ["BMIS 235"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "15:30", end: "16:45" }, { id: "02", days: "MW", start: "09:30", end: "10:45" }] },
    "BMIS 340": { title: "Business Analytics", credits: 3, prereqs: ["BMIS 310", "STAT 200"], terms: ["Fall", "Spring"],
      sections: [{ id: "01", days: "TR", start: "14:00", end: "15:15" }] },
    "BMIS 410": { title: "Networks and Cybersecurity", credits: 3, prereqs: ["BMIS 235"], terms: ["Fall"],
      sections: [{ id: "01", days: "MW", start: "15:30", end: "16:45" }] },
    "BMIS 450": { title: "IT Project Management", credits: 3, prereqs: ["BMIS 320"], terms: ["Spring"],
      sections: [{ id: "01", days: "TR", start: "09:30", end: "10:45" }] },
  },

  // Requirements every business student must complete.
  core: {
    foundation: ["BUS 101", "MATH 140", "ECON 201", "ECON 202", "ACCT 201", "ACCT 202", "STAT 200", "BMIS 235", "BUS 250"],
    upper: ["BLAW 301", "FIN 301", "MKTG 301", "MGMT 301", "OPS 330", "BUS 490"],
  },

  // Major-specific requirements: everything in `required`, plus `electivesNeeded` from `electives`.
  majors: {
    ACCT: { name: "Accounting", required: ["ACCT 301", "ACCT 302", "ACCT 330", "ACCT 340", "ACCT 410"],
            electives: ["ACCT 420", "ACCT 430", "FIN 320", "BMIS 310"], electivesNeeded: 1 },
    FIN:  { name: "Finance", required: ["FIN 320", "FIN 340", "FIN 350"],
            electives: ["FIN 410", "FIN 430", "FIN 450", "ACCT 301", "BMIS 340"], electivesNeeded: 2 },
    MKTG: { name: "Marketing", required: ["MKTG 310", "MKTG 320", "MKTG 490"],
            electives: ["MKTG 330", "MKTG 340", "MKTG 420", "BMIS 340", "MGMT 340"], electivesNeeded: 2 },
    MGMT: { name: "Management", required: ["MGMT 310", "MGMT 320", "MGMT 330"],
            electives: ["MGMT 340", "MGMT 410", "MGMT 450", "MKTG 340", "BMIS 450"], electivesNeeded: 2 },
    BMIS: { name: "Business Management Information Systems", required: ["BMIS 310", "BMIS 320", "BMIS 330", "BMIS 340"],
            electives: ["BMIS 410", "BMIS 450", "ACCT 420", "MKTG 330"], electivesNeeded: 2 },
  },
};
