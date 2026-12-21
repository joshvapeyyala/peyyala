# Audit app: overview

One read-only place to see **everything that happened, in every product**:
who did what, to what, when, and whether it worked.

Written 2026-12-07. Nothing is built yet. The first step is the design
(`C:\Users\J\source\design\37-admin-audit.html`), then the backend in phases
([04](04-build-order.md)).

| File | What's in it |
|---|---|
| 00-overview.md | This page: what it is, what it covers, how it works, the rules |
| [01-events.md](01-events.md) | Every event, product by product, and what exists today |
| [02-design.md](02-design.md) | The screens of `37-admin-audit.html` |
| [03-backend.md](03-backend.md) | Tables, the collector, server scripts, outside services, hosting |
| [04-build-order.md](04-build-order.md) | Phases, checklist, open questions |
| [logs/](logs/) | Work log, one file per day |

## What it covers

Four kinds of events, from every product:

| Kind | What | Examples |
|---|---|---|
| **Admin actions** | What an admin of a product did | Suspended an account, approved a vault recovery, changed a category |
| **Customer accounts** | What happened to a customer's account | Signed in, sign-in failed, signed out a browser, exported data, deleted the account |
| **Platform changes** | What the people who run a platform did, and what an organisation's admins did inside it | Onefold support opened an organisation's portal, an org admin removed someone's access, a church's giving details changed |
| **Server events** | What happened to the machines, the code and the outside services | Deploys, migrations, backups, restore tests, SSH sign-ins, alerts, DNS changes, new AWS keys |

Products: **peyyala.com** (portfolio and its admin apps: Infra, Mail,
Notebook, Audit itself), **CareDeck**, **Xpensefy**, **Lineage**,
**Bytenote**, **Onefold**. Plus the shared things: the server `shared-1`, the
AWS account, Cloudflare, GitHub and Vercel.

## What it is not

| Not this | That lives in |
|---|---|
| Why we did something | The Notebook's log. An audit row links to "Write why in the Notebook"; a log entry can point at an audit row |
| App output, errors, slow queries | Server logs (`pm2 logs`, Caddy, Postgres), see [hosting 08](../../hosting_december_2026/08-logs-and-monitoring.md) |
| Email conversations | Mail |
| Customers' own content (expenses, journal, notes, patient records, prayers) | Never. Only *that* something changed, never *what it says* |

## How it works, in one picture

```
 each product's own database                      audit_prod (on shared-1)
 ┌─────────────────────────────┐   collector,     ┌────────────────────────┐
 │ Xpensefy   AdminActivity    │   every minute,  │ audit_event            │   Audit app
 │ Bytenote   AdminActivity,   │   read-only  ──▶ │  one shape for all     │ ─▶ (read-only screens,
 │            CustomerLog      │   logins         │ audit_source           │     CSV export)
 │ Onefold    audit_event      │                  │  where each came from, │
 │ peyyala    audit_event      │                  │  how far it has read   │
 │ CareDeck / Lineage  [check] │                  └────────────────────────┘
 └─────────────────────────────┘                         ▲          ▲
 server scripts (deploy, backup, restore, alerts) ───────┘          │ insert-only login
 outside services (GitHub, Vercel, AWS CloudTrail, Cloudflare,      │
                   UptimeRobot, healthchecks.io) ── collector ──────┘ polls their APIs
```

1. **Each product keeps writing its own log, in its own database.** That's the
   record of truth, and B2B customers can be shown their part of it inside
   the product (Onefold already has these screens).
2. **A collector copies new rows into one database, `audit_prod`,** turning
   each product's shape into one shared shape. It only reads, with logins
   that can't change anything in the products.
3. **Server scripts write straight into `audit_prod`** with a login that can
   only add rows.
4. **The Audit app only reads the events.** Nobody can edit or delete an
   event from it. What *is* editable is its **Settings**: how long events are
   kept, which are recorded, their severity, alerts, privacy and sources
   (see [Settings](#settings) below).

Why copy rather than read every product live: one query across everything,
filters and paging that stay fast, and the history survives a product being
down or moved (Vercel/Neon today, shared-1 later).

## The rules

| Rule | Why |
|---|---|
| **Append only.** No UPDATE or DELETE grants on `audit_event`; a trigger refuses them too. Only the retention job can remove old rows | An audit log someone can edit proves nothing |
| **Never store content.** Store the ids, names and *which fields* changed; for settings, the old and new value. Never passwords, tokens, keys, message bodies, journal text, vault data, patient notes or prayer requests | It would make the audit log the most dangerous database we have |
| **Never store secret values.** "Changed `GOOGLE_CLIENT_SECRET`", never the value | Same |
| **Short IPs.** Keep the first three parts (`49.37.12.x`) and the browser name, not the full IP or the whole user agent | Enough to spot a strange sign-in, not enough to track a person |
| **A deleted customer becomes "Deleted user CU-123".** The events stay; the name and email go | The account is gone, the record that something happened stays |
| **Every event has an outcome:** ok, failed or refused | Failures are often the most important rows |
| **Viewing is open to admins; exporting is itself an event** | A CSV of customer events leaving the system should leave a trace |
| **Times in UTC, shown in IST** | One clock in the database, the user's clock on screen |
| **Every setting change is an event too** (`setting.changed` in the Audit app itself, with before and after) | Shortening retention or turning an event off removes evidence, so it must leave its own trace |

## Settings

**Everything is configurable** (decided 2026-12-07), in the Audit app's own
**Settings** group, not in a separate app. Reasons: a change to these
settings is itself an audit event; the settings need the event counts to show
what a change does; and each admin app owns its own settings (Mail's are in
Mail). A separate "Admin" app may come later, only for things that span every
admin app (who can open which app, alert addresses, the product list).

| Setting | Controls | Starting value |
|---|---|---|
| **Retention** | How long each kind is kept; can be set per product | Admin and platform 2 years · server 1 year · customer 180 days |
| **What to record** | Each event on or off, per product | Everything on |
| **Severity and alerts** | Each event's severity; which ones email you, and how often at most | The table in [01](01-events.md#severity); critical events email you, at most one per action per hour |
| **Privacy** | IP shortening, how a deleted customer is shown, what's never stored | First three parts of the IP; "Deleted user CU-123" |
| **Sources** | Each source on or off; how often it's read | All built sources on; every minute (outside APIs every 5 minutes) |

### Guards

| Guard | Why |
|---|---|
| Admin, platform and server events can't be turned off; only customer events and noisy server events (successful nightly jobs) can | The record that matters most can't be switched off by accident |
| Retention can't go below 30 days | A mistake can't wipe the log overnight |
| Every change shows a **preview** before saving: "This deletes 12,400 customer events older than 90 days" / "Xpensefy sign-ins happen about 300 times a day" | You see the cost of a change before making it |
| Shortened retention waits **7 days** before anything is deleted, and can be undone in that time | A second chance |
| Only the owner (you) can change settings, even when others can view events later | |
| "Never stored" items (passwords, tokens, content) aren't settings at all | Some things must not be switchable |

The retention job (`audit-retention`, nightly) reads the settings and writes
its own event: "Removed 1,240 events older than their retention".

**What to record** decides what the central log keeps. Each product still
keeps its own log in its own database; whether those follow the same
settings is a later question ([04](04-build-order.md#open-questions)).

## Cost

About nothing. One event is about 1 KB. Even 10,000 events a day is about
300 MB a month before retention trims it, on the database that's already
there. The outside APIs used (CloudTrail event history, GitHub, Vercel,
Cloudflare, UptimeRobot, healthchecks.io) are free at this size; see
[03](03-backend.md#outside-services) for the ones still to check.
