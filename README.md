# ZagPlan: Registration Planner for Business Students

Making a registration plan every semester that fits your degree requirements and your time constraints is tedious and slow. ZagPlan does that work for business students. Check off the classes you've finished, pick your concentration and block the times you can't do class. ZagPlan then shows:

- **Where you stand:** business core, concentration, and broadening/international progress
- **Classes to consider:** ranked by what keeps you on track (prerequisites, classes that unlock others)
- **Sample registration plans:** up to three conflict-free schedules with a weekly calendar, plus copy and print
- **Roadmap to graduation:** prerequisites in order, term by term

Requirements follow the BBA degree in the Gonzaga undergraduate catalog. Section times are samples.

## Project structure

```
public/index.html   The whole app: HTML, CSS and JavaScript in one file
wrangler.jsonc      Cloudflare config that serves the public folder
```

There's no build step. Open `public/index.html` in a browser to run it locally.

## Deploying on Cloudflare

The Cloudflare Worker must be connected to this GitHub repository (Worker → Settings → Builds → Connect). After that, every push to `main` redeploys, and Cloudflare serves the `public` folder as set in `wrangler.jsonc`.

_ZagPlan is a student project and not an official Gonzaga University tool. Confirm real sections in Zagweb and check your plan with your advisor._
