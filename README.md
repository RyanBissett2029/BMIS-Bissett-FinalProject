# Course Compass: Registration Planner for Business Students

Planning registration every semester around degree requirements and time constraints is tedious. Course Compass does that work for you: enter your **business major** and the **classes you've completed**, set your **time constraints**, and get:

- **Degree progress**: foundation, business core, major requirements and electives
- **Classes to consider**: every course you're eligible for this term, ranked by how much it keeps you on track (prerequisite chains, courses offered only in Fall or Spring)
- **Sample schedules**: three conflict-free plans (Fastest Track, Compact Week, Sleep-In) with a weekly calendar and a copyable registration list
- **Graduation roadmap**: a semester-by-semester path to finishing your business requirements

Majors supported: Accounting, Finance, Marketing, Management and Business Management Information Systems.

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

## Using real course data

`public/js/catalog.js` holds **sample data**. To use your school's real data, edit:

- `courses`: code, title, credits, prerequisites, the terms it's offered, and its sections (days `MTWRF`, 24-hour times)
- `core`: business foundation and upper-division core required of every major
- `majors`: required courses, elective options, and how many electives are needed

## Deploying on Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages → Create → Import a repository**.
2. Choose this repository. If it isn't listed, use **Configure GitHub App** to give Cloudflare access to it.
3. Keep the defaults and deploy. Cloudflare reads `wrangler.jsonc` and serves the `public` folder. Every push to `main` redeploys automatically.

## How plans are built

1. Remaining requirements = core + major required courses not yet completed, plus enough electives to reach the required count.
2. A course is **eligible** if all of its prerequisites are completed and it's offered in the chosen term.
3. Each eligible course gets a priority score: longest chain of courses that depend on it, number of courses it unlocks, required over elective, and a bonus if it's only offered this term.
4. Every combination of eligible courses and sections that fits your credit limit, days off, time window and busy times is enumerated. Plans with the most credits are then ranked for each goal.
5. The roadmap repeats the Fastest Track plan term by term until every requirement is planned.

_Sample catalog data is for demonstration only. Always confirm requirements and section times with your advisor and the official schedule._
