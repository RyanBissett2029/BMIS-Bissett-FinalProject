# Course Compass: Registration Planner for Business Students

Planning registration every semester around degree requirements and time constraints is tedious. Course Compass does that work for you: enter your **business major** and the **classes you've completed**, set your **time constraints**, and get:

- **Degree progress**: foundation, business core, major requirements and electives
- **Classes to consider**: every course you're eligible for this term, ranked by how much it keeps you on track (prerequisite chains, courses offered only in Fall or Spring)
- **Sample schedules**: three conflict-free plans (Fastest Track, Compact Week, Sleep-In) with a weekly calendar and a copyable registration list
- **Graduation roadmap**: a semester-by-semester path to finishing your business requirements

Programs supported, modeled on a real AACSB business school catalog:

- **Majors:** Accounting, Marketing, and Business Administration
- **Business Administration concentrations:** Finance, Management Information Systems, Business Analytics, Human Resource Management, Entrepreneurship and Innovation, Operations and Supply Chain Management, Economics, Law and Public Policy

The planner also tracks the shared business curriculum, "choose one of" requirements, class-standing limits, a general education core and the 128-credit degree total.

## Project structure

```
public/
  index.html        Home page
  planner.html      Planner page
  css/styles.css    Styling (includes print styles)
  js/catalog.js     Course catalog: courses, prerequisites, sections, requirements
  js/planner.js     Planning engine (no DOM; runs in the browser or Node)
  js/app.js         Form handling and rendering
wrangler.jsonc      Cloudflare Workers static-site config
```

The site is plain HTML, CSS and JavaScript with no build step. To run it locally, open `public/index.html` (home page) or `public/planner.html` (the planner) in a browser, or serve the folder:

```bash
npx serve public
```

## Course data

`public/js/catalog.js` holds the requirements and courses. Section times are **sample times** generated from each course code, because catalogs don't list sections.

- **Courses:** code, title, credits, prerequisites (an inner list means "any one of"), `concurrent` prerequisites that may be taken the same term, `standing` (minimum earned credits), `terms` offered, `demand`, and `intl` / `exp` tags.
- **`common`:** requirement groups every business student takes.
- **`majors` and `concentrations`:** requirement groups. A group without `choose` means take every course; `choose: n` means pick n. `limit` enforces rules like "only one elective outside MKTG".
- **`core`:** general education areas. `satisfiedBy` lists business courses that also count, such as ECON 201 for Social Sciences.

## Deploying on Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages → Create → Import a repository**.
2. Choose this repository. If it isn't listed, use **Configure GitHub App** to give Cloudflare access to it.
3. Keep the defaults and deploy. Cloudflare reads `wrangler.jsonc` and serves the `public` folder. Every push to `main` redeploys automatically.

## How plans are built

1. Completed courses are matched to requirement groups: "take all" groups first, then "choose" groups from the smallest list to the largest, so one course never counts twice.
2. A course is **eligible** if its prerequisites are done (or can be taken the same term), your class standing is high enough, and it's offered in the chosen term.
3. Each eligible course gets a priority score: the chain of courses that depend on it, how many it unlocks, required over elective, lower-division core first, and a bonus if it's only offered this term.
4. Every combination of eligible courses and sections that fits your business-credit limit, group rules, days off, time window and busy times is enumerated. Plans with the most credits are ranked for each goal, and general education core slots fill out your total credit load.
5. The roadmap repeats this term by term, adding core and general elective slots, until every requirement is met and you reach 128 credits.

_Sample catalog data is for demonstration only. Always confirm requirements and section times with your advisor and the official schedule._
