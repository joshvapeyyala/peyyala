# The design: `40-admin-tests.html`

A standalone design file like 35–39, in `C:\Users\J\source\design`, in the
same frame as Mail, Infra, the Notebook, Audit and APIs: top bar, grouped
side menu, one coloured module card per page. Dark and light. App colour
**fuchsia `#C026D3`** (free among the real apps; Settings stay red).

Sample data: the real endpoint lists of Xpensefy, Bytenote and peyyala (the
same as 39), the flows and pages of [01](01-tests.md); results are made up.
"Now" is 9 Dec 2026, 11:40 IST, like 39, so stories line up across apps:
Xpensefy's slow export (APIs) is the export flow that timed out (Tests).

Lessons from Audit and APIs, applied:
- Lists are **one full-width table** with dropdowns at the top, 20 a page, and a search box.
- Products are **rows**, never columns.
- A row opens a **full page with "← back"**.
- Settings have their own colour, a preview, Save and Undo.
- Never clip; fill 1440×900.

## The frame

- Top bar: Apps · app tile **Tests** · crumb `Infra · Mail · Notebook · Audit · APIs`
  · Search or jump (Ctrl K) · light/dark · avatar.
- Side menu:

| Group | Page | Hash |
|---|---|---|
| Home | Overview | `#overview` |
| Tests | Runs | `#runs`, `#runs/<id>` opens one |
| | Tests | `#tests`, `#tests/<id>` |
| | Screens | `#screens`, `#screens/<id>` |
| | Accessibility | `#a11y` |
| | Speed | `#speed` |
| | Coverage | `#coverage` |
| Settings | Schedules | `#schedules` |
| | Targets and accounts | `#targets` |
| | Limits | `#limits` |

- Menu footer: "Production runs are read-only", Ctrl K hint, "Sample data".
- **Run now** (top right of Overview and Runs): product, environment, what
  (API checks · Flows · Everything), devices (Nightly set · Every device) →
  Start. Production runs queue on GitHub Actions (API checks on shared-1); a
  new row appears as **Running** with its progress. Local can't be started
  from the app: it shows the command to copy (`npm run e2e -- --project=…`).

## Overview

- **Last night card:** one sentence ("Last night: 1,212 tests, 9 failed, 6
  flaky; 3 need you"), then **Needs you**: failing tests (newest first), screens
  to review, new serious accessibility issues, pages over a speed budget.
- **KPI strip:** pass rate (last night), failed, flaky, screens to review, next run.
- **Products:** a row per product: tests, last run, passed / failed / flaky
  bar, screens changed, accessibility issues, slowest page, environments.
- **Recent runs:** the last 6, with status and how long they took.

## Runs

- KPI strip: runs (7 days), pass rate, average time, GitHub minutes this month.
- Dropdowns: Product · Environment (Production, Local) · Trigger (Schedule,
  Run now, After deploy, Laptop) · Result. 20 a page.
- Table: run number, when, product, environment, trigger + commit, what ran,
  devices, time, a passed/failed/flaky bar, result.

## One run (`#runs/<id>`)

"← All runs", run number and result chip, product · environment · trigger · commit.
- **Summary strip:** tests, passed, failed, flaky, skipped, time.
- **By device:** a grid, kind (API checks, Flows, Screens, Accessibility,
  Speed) × project (chromium-desktop…), each cell passed/failed.
- **Failed and flaky:** each with the error (first line), the failing step,
  a screenshot of the moment, **Open trace** (Playwright's trace viewer,
  hosted at `/tests/trace`), and "Open test".
- Re-run failed (production only).

## Tests

- KPI strip: tests, generated vs written, failing now, flaky, quarantined.
- Dropdowns: Product · Kind (API check, API flow, Screen flow, Screen,
  Accessibility, Speed) · Result · Production-safe. Search over title and file.
- Table: title (with file under it), product, kind, the last 14 results as
  dots, pass rate (30 days), average time, status.

## One test (`#tests/<id>`)

History strip (last 30 runs, per project), steps with times from the last
run, the last error, what it covers (endpoints → link to APIs `39#endpoints/<id>`,
pages), file, tags. **Quarantine** for flaky tests (keeps running, doesn't
fail the run; reason and an end date, 14 days by default).

## Screens

Review queue first: cards with the page, product, device, how much changed
(%), and a small picture with the change outlined. Dropdowns: Product ·
Device · Status (To review, Approved, Rejected, Same).

## One screen (`#screens/<id>`)

Three views: **Approved**, **New**, **Difference** (changed pixels in red),
and a **slider** that wipes between Approved and New. **Approve** (the new
picture becomes the baseline; recorded in Audit) or **Reject** (it's a bug:
the test stays failed, with a note). History of earlier approvals.

## Accessibility

KPI strip by impact (critical, serious, moderate, minor). Table grouped by
rule: rule (axe id and plain words), impact, pages and products, how many
elements, first seen, status (New, Known, Accepted). A row shows an example
element and how to fix. "Accept for now" with a reason.

## Speed

Dropdown device (phone / desktop). Table: page, product, LCP, CLS, blocking
time, JS size, each against its budget (red over), trend over 14 nights.

## Coverage

Per product: endpoints with generated checks (all), endpoints with a written
test (and which are not), pages with screens, flows that run on production.
The endpoints without a written test link to APIs, busiest first, so the
next test to write is the one people use most.

## Settings

**Schedules:** each schedule as a row: what (API checks, nightly, weekly,
after deploy), products, environment, devices, when, runs on (shared-1,
GitHub Actions), on/off. GitHub minutes used this month and the estimate.

**Targets and accounts:** per product and environment: the URL, how it
signs in (demo, signed out, dev login), what's allowed (read-only), the
rate-limit headroom, and "Check now" (one health call).

**Limits:** screen difference %, accessibility levels that fail, speed
budgets (phone, desktop, per page overrides), flaky rule, retries, how long
results and pictures are kept, alerts. Preview: "With these values, last
night would have had 7 failed and 4 over budget." Save and Undo.
