# The design: `37-admin-audit.html`

A standalone design file like 35 and 36, in
`C:\Users\J\source\design`, with sample data for every product and every
kind of event. Same frame as Mail, Infra and the Notebook (top bar, grouped
side menu, one coloured module card per page, version picker). Dark and light.

What the last two apps taught us, applied here:
- One card per page, with **dropdowns** at the top choosing what it holds
  (Stack and Guides), not many boxes.
- Lists are **one full-width table**; a row opens a **side panel** (To do, Log).
- Cards only where you browse (Topics, Stack): short, the same lines on every card.
- Show a column on every row, even when all rows match (To do's Status).
- No colourless "simple"; never clip; fill the screen.

## The frame

- Top bar: Apps · app tile **Audit** · crumb `Infra · Mail · Notebook` ·
  Search or jump (Ctrl K) · light/dark · avatar. No "New" button: no events
  are created here.
- Side menu:

| Group | Page | Hash |
|---|---|---|
| Home | Overview | `#overview` |
| Records | Events | `#events`, `#events/<id>` opens one |
| | People | `#people`, `#people/<id>` |
| | Server | `#server` |
| Settings | Retention | `#retention` |
| | What to record | `#record` |
| | Severity and alerts | `#alerts` |
| | Privacy | `#privacy` |
| | Sources | `#sources` |

- Footer of the menu: "Events can't be changed · settings can", Ctrl K hint, "Sample data".
- The Settings group has its own colour, so it's clear when you're on a page
  that changes something.

## Overview

What happened, and what needs a look. Fits 1440×900.

- **Today card:** one sentence ("1,284 events today, 2 need a look: last
  night's Bytenote backup failed, and someone tried the Xpensefy admin").
  Below it, **Needs a look**: the warning and critical events of the last 7
  days, newest first, each opening its side panel.
- **At a glance:** per kind (Admin, Customer, Platform, Server), events
  in the last 7 days with an 8-week sparkline; failed and refused counts.
- **Products:** one short row per product: events this week, last admin
  action, last deploy (ok / failed), last backup (ok / failed). Click → Events
  filtered to that product.
- **Server:** last deploy, last backup and last restore test per project;
  anything older than it should be is amber.

## Events (the main page)

One card. The table of everything, newest first, 20 rows a page.

**Dropdowns** (counts in each, and each one's counts follow the others):

| Dropdown | Choices |
|---|---|
| Product | All products, then each product with its portals indented: “CareDeck: Customer portal”, “CareDeck: Admin portal”, “CareDeck: Server” (deploys, backups). B2B products (CareDeck, Onefold) have two portals, B2C ones (Xpensefy, Lineage, Bytenote) one; peyyala.com has Website and Admin portal. Onefold's organisations sit under its Customer portal. Shared (server, AWS, Cloudflare, GitHub, Vercel) has none |
| Kind | All · Admin actions · Customer accounts · Platform changes · Server events |
| Outcome | Any · Worked · Failed · Refused |
| When | Today · Last 7 days · Last 30 days · This year · Pick dates |

Plus a search box (person, email, target, action words, TD-n, commit).
Active filters show as chips with ×, like Practice's "Only: …".

**Columns:** Time (IST, "14:02", day lines between days like the Log's month
lines) · Product · Who (avatar letter + name; "System" for scripts) · What
(the sentence) · Target · Kind chip · Outcome chip · "…".

**Side panel** (click a row):
- The sentence, time in IST and UTC, product, kind, severity, outcome.
- Who: name, email, role, short IP, browser (customer and admin events).
- Target: what it was done to, with a link into the product's admin where
  one exists.
- Changes: a small table *field · before · after* when there are any.
- Related: other events of the same attempt (a sign-in's start and result),
  the same deploy, or the same target in the last 30 days.
- Source: which table or script it came from, its id there.
- Footer: Copy link · **Write why in the Notebook ↗** (opens the Notebook's
  new log entry prefilled) · "Open in *product*".

**"…" on a row:** Show only this person · Show only this target · Show
only this product · Copy link.

**Export:** a button in the header exports the current filters as CSV, and
writes an `audit.exported` event.

## People

Who did things in the products. One card like Events: a full-width table, a side panel per person. Scripts, outside services and server events (deploys, backups, SSH) aren't here: they're on the Server page.

- KPIs: people and systems · seen today · new this week (first seen in 7 days) · with problems (failed or refused, 30 days).
- Dropdowns: **Product** (the same list as Events, portals included) without the Server entries and Shared, and **Side**: Everyone · Admin side (you, Onefold's support team) · Customer side (customers, clinic staff, organisation admins). Plus a search box (name, email, role, CU-…). 20 a page, most recently seen first.
- Columns: Person · Role · Product · portal (the one they use most, "+N more") · Last seen · 30 days · Problems.
- Side panel (`#people/<id>`): role and side, first and last seen, events, where they signed in from; **Where**: each product and portal with its count; failed or refused in 30 days; the latest events (each opens it). Footer: "Everything they did, in Events" (Events filtered to them, server events included) · Copy link.

## Server

Deploys, backups and the machines. One card with dropdowns **Show** (the view), **For** (All products, each product,
"Every product (shared)") and, where a view has types, **Type**. Each view has a summary on top and the list of its
events below.

The list has its own columns, not Events': Time · **Where** (shared-1, AWS, Cloudflare, Vercel: the machine or
service it happened on) · **For** (the product, or "Every product") · Who · What happened · **Result** · "…".
Alerts show Open, "Cleared after 30 min" or "Lasted 30 min" as their result, not "Worked".

| Show | Summary | Type |
|---|---|---|
| Deploys | Per project: runs on, last deploy and commit, by, how long, result | |
| Backups | Per database: last night (re-runs noted), size, 14-night size line, last restore test, next run | |
| Access | Each way in (SSH key, AWS console user, access keys): where, last used, from, uses in 30 days, note (MFA, read-only) | SSH · AWS console · Access keys |
| Changes | Per type: 7 days, 30 days, last, latest; security updates as "7 runs, 17 packages this week" | All but security updates (default) · Settings (.env) · DNS · Migrations · Security updates |
| Alerts | Each alert: where, for, fired, how long it lasted (or "so far"), Open / Cleared; open ones first | |

A backup or restore test belongs to the product whose database it is (`audit_prod` is shared).
Where comes from the source (CloudTrail → AWS, Cloudflare → Cloudflare, Vercel → Vercel, server scripts →
shared-1), so it needs no column of its own; an alert can name it in `detail.at`.

## Settings

Every Settings page works the same way, like the rest of the frame: **one
card, dropdowns at the top**, a table of settings, and the change flow:

1. Change a value in the table (a dropdown or number per row).
2. A **preview bar** appears at the bottom of the card: what the change does
   ("Deletes 12,400 customer events older than 90 days, on 14 Dec"), with
   **Save** and **Cancel**.
3. Saving writes an `audit.setting_changed` event; a toast shows **Undo**.
4. Each row shows when it last changed and by whom, and a "History" link
   that opens the Events table filtered to that setting.

Rows that a guard locks (admin events can't be turned off, 30-day minimum)
show a lock and a one-line reason instead of a control.

### Retention

Every product has its own value for each kind it has; there is no all-products default, so one change can't
overwrite every product. New products start from the starting values in [00](00-overview.md#settings).

Top strip (all products, or the open product): Events kept · Space · Removed last night (from the nightly
`audit.retention_run`) · Deleted next (count and when) · Shortest (value, and whose).

No Product dropdown. `#retention` is the overview; clicking a product opens `#retention/<product>`, which has an
"← All products" button and the product's name in place of the dropdown.

- **All products (`#retention`, view only):** a table with **one row per product** and one column per kind (Admin actions ·
  Customer accounts · Platform changes · Server events), so more products just mean more rows. Each cell is that
  product's value ("—" where it doesn't have that kind; amber with a clock while a shortening waits), then Events
  now, Space and Deleted next ("17 tomorrow at 3 AM"). A search box finds a product; 20 a page. Clicking a row
  opens that product. Nothing can be changed here.
- **A product (`#retention/<product>`):** a row per kind it has (Bytenote has no platform changes, and a line says so). Each row: the kind
  in plain words · **Kept for** (30 days · 90 days · 180 days · 1 year · 2 years · 5 years · Forever) · Events now ·
  Space (about 1.2 KB an event) · **First removed on** (oldest event + kept for, after any 7-day wait; "every night
  now" once started) · Last changed. "Other products aren't touched."

**Coming deletions** sit on top, one line per product whose events the nightly job will delete in the next 7
nights: "Xpensefy: about 17 events will be deleted permanently tomorrow at 3 AM · customer accounts older than 180
days; then every night" with **Change** (opens the product). A shortened value that's still in its 7-day wait shows
the same way from the night it takes effect ("Bytenote: about 10 events … on Mon 14 Dec at 3 AM · … you shortened it
on 4 Dec") with **Undo**. The strip's fourth card is **Deleted next** (count and when).

### What to record

Works like Retention: every product has its own switches; there is no all-products value, so turning an event off in
one product never touches another. No Product dropdown.

Top strip: Event types · Recorded (switched on) · Turned off (in how many products) · Always on (admin, platform,
server) · Events a day (and about how many a day aren't recorded).

- **All products (`#record`, view only):** one row per product: Recorded ("25 of 27") · Turned off · Which (the
  event keys turned off, first three) · How often (events a day) · Last changed. A search box finds a product; 20 a
  page. Clicking a row opens the product.
- **A product (`#record/<product>`):** "← All products" and the product name; a Kind dropdown and an event search.
  One row per event key the product has ([01](01-events.md)): Event · What it says · Kind · How often (last 30
  days) · Recorded (switch, or a lock for admin, platform and server events, except noisy nightly jobs) · Last
  changed. On a phone each row shows the event and its switch.

### Severity and alerts

Works like Retention and What to record: each product has its own severity and "Email me" for every event; there is
no all-products value. No Product dropdown. The note on top says alert emails go to the owner through SES, with
"Send a test".

Top strip: Event types · Needs a look (warning or critical) · Critical · Email you (event types) · Emails, 7 days
(and how many alerts reached Needs a look).

- **All products (`#alerts`, view only):** one row per product: Needs a look ("10 of 27") · Critical · Email you ·
  Alerts, 7 days · Emails, 7 days · Last changed. A search box finds a product; 20 a page. Clicking a row opens
  the product.
- **A product (`#alerts/<product>`):** "← All products" and the product name; a Severity dropdown and an event
  search. One row per event key: Event (with its severity dot) · What it says · Severity (Info, Notice, Warning,
  Critical) · Email me (Off, Every time, At most hourly, Daily summary) · Last happened · Last changed. On a phone
  the event sits on its own line with both dropdowns below.

### Privacy

Works like the other settings pages: each product has its own choices; no all-products value and no Product
dropdown. Changes apply to new events; past events keep what they had.

Top strip: Events with an IP · With a browser · Not keeping IPs (which products) · Never stored (how many things) ·
Changed (from the starting choice).

- **All products (`#privacy`, view only):** one row per product: IP addresses ("first three parts" / "not kept") ·
  Browser ("name only" / "not kept") · When a customer deletes their account ("kept, anonymised" / "removed too";
  "—" for products without customer accounts) · Never stored ("5 things, incl. patient notes") · Last changed. A
  value that differs from the starting choice is amber. Search box, 20 a page; a row opens the product.
- **A product (`#privacy/<product>`):** "← All products" and the product name; the short list of choices as radio
  buttons (IP addresses: keep 3 parts / keep none · Browser: name only / none · deleted customers: "Deleted user
  CU-123" / remove their events too, only in CareDeck, Xpensefy, Lineage and Bytenote), then the locked "Never
  stored" list with no controls: the shared items (passwords, tokens and keys, secret values, email and message
  bodies) plus the product's own private content, highlighted (CareDeck: patient notes · Xpensefy: expenses and
  amounts · Bytenote: journal and note text, vault contents · Onefold: prayer requests).

### Sources

Same layout as the settings pages. Each source belongs to one product (server-wide ones to Shared).

Top strip: Sources · Healthy · Failing · Slow · Off or not set up. Note: each product keeps its own log too, so a
source that falls behind catches up when it's read again; turning one off loses nothing at the product.

- **All products (`#sources`, view only):** one row per product: Sources · Healthy · Needs attention (each source
  that isn't healthy, with its status) · Last event · Worst status. Search box, 20 a page; a row opens the product.
- **A product (`#sources/<product>`):** "← All products" and the product name; one row per source: Source (and
  how it's read: read-only database login / insert-only from scripts / read-only API token) · Kind · Last event ·
  Last read · Errors · Status (Healthy, Slow, Failing, Off, Not set up) · Read (every minute / 5 min / 15 min /
  hour) · On. On a phone each row shows the source, its status and its switch.

## Sample data

Enough to fill every page, including Settings (a pending retention change
with Undo, one locked row, a source that's failing): two weeks of events across all products,
including the December move (CareDeck deploys to shared-1, EC2 deleted),
a failed Bytenote backup, a refused Xpensefy admin sign-in, Onefold support
access to one organisation, a run of failed sign-ins on one account, and a
new AWS key. Names and organisations are invented; no real customer.

## Versions

Start with **A only**, in the frame. Add versions only if you want to
compare layouts.
