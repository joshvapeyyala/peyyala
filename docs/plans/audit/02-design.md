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

Deploys, backups and the machines. One card with a **Show** dropdown:

| Show | What |
|---|---|
| Deploys | Per project: last deploy, commit, who, how long, ok/failed; then the timeline |
| Backups | Per database: last night, size trend, S3 key, last restore test; missed nights in red |
| Access | SSH sign-ins, sudo, AWS console sign-ins, new keys |
| Changes | Settings (`env.changed`), Caddy, projects added/removed, DNS, AWS |
| Alerts | Fired and cleared, with how long each lasted |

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

Dropdown "Product" (All products, then each). Rows: Admin actions ·
Customer accounts · Platform changes · Server events. Columns: Kept for
(30 days · 90 days · 180 days · 1 year · 2 years · 5 years · Forever) ·
Events now · Oldest event · Last changed. A product row that differs from
"All products" shows "custom" and a "Use the default" link.

Pending deletions (shortened in the last 7 days) are listed on top, each
with "Undo" and the date it will run.

### What to record

Dropdowns "Product" and "Kind". One row per event key ([01](01-events.md)):
Event · Sentence · Kind · How often (per day, last 30 days) · Recorded
(on/off switch) · Last changed. Locked rows for admin, platform and server
events that can't be turned off.

### Severity and alerts

Dropdowns "Product" and "Severity". One row per event key: Event · Severity
(info / notice / warning / critical) · Email me (off / every time / at most
once an hour / daily summary) · Last fired. At the top: where alert emails go
(your address), and a "Send a test" button.

### Privacy

A short list, not a table: IP addresses (keep 3 parts / keep none) ·
browser (name only / none) · deleted customers ("Deleted user CU-123" /
remove their events too) · and a fixed, locked list "Never stored"
(passwords, tokens, keys, message bodies, journal text, vault data, patient
notes, prayer requests) with no controls.

### Sources

Can the log be trusted, and what's switched on. One row per source:

Source · Product · Kind · Last event · Last read (e.g. "40 s ago") · Behind
by · Errors · Status chip (Healthy / Slow / Failing / Off / Not set up) ·
Read every (1 min / 5 min / 15 min / 1 hour) · On/off.
Sources still to build show "Not set up" with what's missing (CareDeck,
Lineage: "code not on this laptop").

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
