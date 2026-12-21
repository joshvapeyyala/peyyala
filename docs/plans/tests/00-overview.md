# Tests app: overview

One place to **run and read the automated tests of every product**: API
tests and browser screen tests, written with Playwright. It shows what passed,
what failed and why (trace, screenshot, diff), which tests are flaky, which
screens changed, and how accessible and fast each page is.

Written 2026-12-09. Nothing is built yet, and **no product has any tests
today** (no Playwright, Vitest or Jest in Bytenote, Xpensefy, Onefold or
peyyala). The first step is the design (`C:\Users\J\source\design\40-admin-tests.html`),
then the shared test kit and the backend in phases ([04](04-build-order.md)).

| File | What's in it |
|---|---|
| 00-overview.md | This page: what it is, what it covers, where it runs |
| [01-tests.md](01-tests.md) | What gets tested in each product: generated API checks, flows, screens |
| [02-design.md](02-design.md) | The screens of `40-admin-tests.html` |
| [03-backend.md](03-backend.md) | The test kit, the runners, the reporter, the tables |
| [04-build-order.md](04-build-order.md) | Phases, checklist, open questions |
| [logs/](logs/) | Work log, one file per day |

## Chosen with the user (2026-12-09)

| Question | Answer |
|---|---|
| What the app does | **Runs tests and shows the results.** Tests live in each product's repo; the app starts runs (on a schedule or "Run now") and shows pass/fail, traces, screenshots and history |
| Where tests run against | **Production** (live sites, read-only, demo account) and **local dev** (localhost, full tests that write). No staging |
| Screen testing covers | **User flows**, **visual comparisons** (Approve / Reject in the app), **devices and browsers** (Chromium, Firefox, WebKit; phone, tablet, desktop), **accessibility and speed** |
| API tests | **Generated from the route registry, plus hand-written flows** |

## What it covers

| Kind | What it checks | Comes from | Runs where |
|---|---|---|---|
| **API checks** (generated) | Every endpoint refuses who it should (401, 403, 404), rejects bad input (400), stays under its time limit | Each product's route registry (`src/server/routes`) | Production + local |
| **API flows** (written) | A real sequence: add an expense, edit it, export, delete | `e2e/api/*.spec.ts` | Local (production: read-only ones) |
| **Screen flows** (written) | Click through a journey in a browser: open the demo, add a note, send the contact form | `e2e/flows/*.spec.ts` | Production (read-only) + local |
| **Screens** (visual) | Each page looks the same as its approved picture, per device | A page list in the product's `e2e/tests.config.ts` | Production |
| **Accessibility** | axe rules (WCAG 2.2 AA) on every listed page | Same page list | Production + local |
| **Speed** | LCP, CLS, blocking time, JavaScript size per page, against budgets | Same page list | Production (Chromium) |

## Environments

| | Production | Local dev |
|---|---|---|
| URL | peyyala.com, xpensefy.peyyala.com… (Vercel URLs until they move) | `localhost:3000`, started by Playwright's `webServer` |
| Signs in as | The product's **demo account** (read-only). peyyala, CareDeck, Lineage: signed out only | The dev account (`/api/dev/login`, `DEV_LOGIN`) |
| Writes | **Never on purpose.** Only requests that must be refused (demo → 403) | Yes: own local database, reset per run |
| Started by | Schedule, "Run now", after a deploy | You, `npm run e2e` on the laptop; results sent to the app |
| Visual comparisons | Yes (stable demo data, one machine type) | Off (data and fonts differ) |

## Where it runs, in one picture

```
 each product's repo                       GitHub Actions (Linux)          admin.peyyala.com/tests
 ┌───────────────────────────┐  nightly,   ┌─────────────────────────┐    ┌───────────────────────┐
 │ e2e/tests.config.ts       │  Run now ─▶ │ browsers: flows, screens│──▶ │ POST /api/tests/results│
 │  pages, flows, accounts   │             │ a11y, speed (Playwright │    │  runs, results, a11y,  │
 │ e2e/api, e2e/flows        │             │ image, Linux only)      │    │  speed → tests_prod    │
 │ src/server/routes ────────┼─ generated  └─────────────────────────┘    │                        │
 │  (registry → API checks)  │  API checks  shared-1, hourly timer:        │ traces, screenshots,   │
 └───────────────────────────┘ ──────────▶  API checks only (no browser) ─▶│ baselines → S3         │
            laptop: npm run e2e (local) ─────────────────────────────────▶ │  joshua-tests-prod     │
                                                                           └───────────────────────┘
```

- **Browsers run on GitHub Actions**, not on shared-1: three browsers need
  1–2 GB of memory, and shared-1 has 2 GB for every app and Postgres. Linux
  minutes are free up to 2,000 a month for private repos; the plan uses about
  800 ([03](03-backend.md#minutes)). Open question 2.
- **API checks run on shared-1**, hourly: no browser, about 150 MB for a minute.
- **One reporter** in every repo sends results to the app, whatever ran them.
- **Visual baselines live in S3**, not in the repo, so "Approve" in the app
  is one copy, not a commit ([03](03-backend.md#visual-baselines)).

## What it is not

| Not this | That lives in |
|---|---|
| Whether the site is up right now | Infra (UptimeRobot) |
| How fast real users' requests are | APIs (Caddy log numbers). Tests measures lab speed, one page at a time |
| Unit tests of functions | Each repo's own tooling (none today); this app is end-to-end only |
| Writing tests in the app | Not planned: tests are code in the repos; the app runs and reads them |
| Load testing | Not planned: production runs must stay light (rate limits, one server) |

## Rules

1. **Production is read-only.** Production runs sign in only as a demo
   account, send writes only where a refusal is expected, and never submit
   real forms (contact, invite, sign-up). The test kit refuses any other
   write when `TESTS_ENV=production` ([03](03-backend.md#production-guard)).
2. **Light on production.** One sign-in per run (stored state), under the
   rate limits, a header `X-Peyyala-Test: <run>` on every request so APIs and
   Audit can tell test traffic from people.
3. **Config, not copies.** Pages, flows, devices, budgets and accounts are
   data in one `tests.config.ts` per product; the logic is in one shared test
   kit ([practice 01](../../../.claude/rules/01-dry-config-driven.md)).
4. **No secrets in results.** Error messages are cut to 500 characters, and
   headers, cookies and tokens are scrubbed from traces before upload.
5. **Everything configurable** like Audit and APIs: schedules, targets,
   budgets, flaky rules and alerts are settings, with starting values in code.
