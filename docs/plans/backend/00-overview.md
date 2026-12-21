# Backend: overview

Plan 4 of the rebuild. Written 2026-12-04, branch `f/joshua/new_portofolio`.

> **Hosting changed (2026-12-04):** the site moves to one Lightsail server
> with PostgreSQL on it ([hosting_december_2026](../../hosting_december_2026/00-overview.md)).
> Where this plan says RDS, `shared-web-1` or the October deploy, read the
> new server. Steps 0, 9 and 10 change accordingly; the rest stands.

Everything behind the screens: database, sign-in, saving settings, the
contact form, the Inbox's email, visitor counting, and the server changes.
**Decided: it all goes live at once.** The old site stays on peyyala.com
until the new portfolio, admin and email are ready together.

It builds on the [admin plan](../admin/00-overview.md), whose decisions still
hold. That plan's [01-inbox-email.md](../admin/01-inbox-email.md) (how email
works) and [02-data.md](../admin/02-data.md) (inbox tables) stay the source
for those parts; the files here add what they don't cover.

## Files

| File | What it covers |
|---|---|
| [01-database.md](01-database.md) | Drizzle, migrations, the fresh start of `peyyala_prod`, every table |
| [02-sign-in.md](02-sign-in.md) | Google sign-in, protecting `/admin` |
| [03-settings-and-saving.md](03-settings-and-saving.md) | Settings, swapping the admin's sample data for real saves, refreshing the site |
| [04-contact-form.md](04-contact-form.md) | The form on the site, its checks, spam guard, rate limit |
| [05-email.md](05-email.md) | Code and setup for SES sending and receiving, retiring Brevo |
| [06-visitors.md](06-visitors.md) | Counting visitors without cookies |
| [07-server-and-go-live.md](07-server-and-go-live.md) | `.env`, AWS permissions, deploy script, the go-live day |
| [logs/](logs/) | What we did, day by day |

## Logs

Every working session adds to `logs/YYYY-MM-DD.md` (one file per day, newest
entry at the bottom). Each entry has:

- **Done:** what changed, with file paths and commits.
- **Decided:** any choice made, and why.
- **Ran:** commands run on the server, in AWS or in DNS. **Never** secret
  values: name the setting, not its value.
- **Problems:** what went wrong and how it was fixed or worked around.
- **Next:** where to pick up.

This overview's checklist says *what* is done; the log says *how* and *when*.

## Decisions

| # | Decision | Choice |
|---|---|---|
| 1 | Release | One go-live for site, admin and email (Step 10). Until then the old site keeps running. |
| 2 | Stack | Same as the old app, already proven on this server: PostgreSQL 18 on the shared RDS, **Drizzle** + `pg`, **better-auth** for Google sign-in, **zod** for input checks, **AWS SDK v3** for SES and S3. No new paid service. |
| 3 | Production database | Start `peyyala_prod` fresh. Its tables belong to the deleted app. Back it up to the backups bucket first, then empty it; migrations start again at `0000`. |
| 4 | Laptop database | Docker PostgreSQL 18 (`docker-compose.yml` comes back), so the laptop matches the server. |
| 5 | Email provider | **SES** for sending and receiving. Brevo is retired once SES works: its key, DNS records and the old `MAIL_FROM` go. |
| 6 | Google sign-in | Reuse the existing OAuth client **Peyyala web** (its redirect URIs already point at `/api/auth/callback/google`). Only `ADMIN_EMAIL` gets in. |
| 7 | Protecting `/admin` | `proxy.ts` only does a fast "is there a session cookie" redirect. The real check (valid session **and** admin email) runs in the `(portal)` layout and again in every server action and admin route. The proxy alone is not security. |
| 8 | How writes happen | Admin saves and the contact form use **Server Actions**. Callers from outside (AWS notifications, the visitor beacon) use **route handlers** under `app/api/`. |
| 9 | Choice lists | Topics, statuses, folders and availability move from `admin/options.ts` to `shared/`, so the site's form, the admin and the zod checks all use one list (DRY rule). |
| 10 | Site cache | Customer pages stay prerendered. Settings are read through one cached function tagged `settings`; saving calls `updateTag("settings")` so the site shows the change at once. (Next.js 16.5: `cacheComponents` is on; see `node_modules/next/dist/docs/app/api-reference/functions/updateTag.md`.) |
| 11 | Visitors | No cookies, no banner, no raw IPs stored: a daily-changing hash. Details in [06-visitors.md](06-visitors.md). |
| 12 | AWS access | The server is shared with other projects, so no instance role. One IAM user for this app in prod (extend the existing prod app user), allowed only its buckets and SES for `peyyala.com`. |
| 13 | Region | Server, RDS and S3 are in Mumbai (`ap-south-1`). SES **sending** there; SES **receiving** in the nearest region that supports it (to check in Step 0). |
| 14 | App errors | Server errors go to the PM2 log with a clear prefix (`[inbox]`, `[form]`, `[auth]`). A failed incoming email is never lost: it stays in S3 and can be processed again. |

## Order

Built on the branch in this order, then released once:

```
0 AWS waits  →  1 database  →  2 sign-in  →  3 settings  →  4 contact form
 →  5 inbox data  →  6 sending  →  7 receiving  →  8 visitors  →  9 server prep  →  10 go live
```

Step 0 starts first because AWS approval can take a day or more.

## Checklist

### Step 0: start the AWS waits (day 1)
- [ ] Check which regions support SES receiving; pick one (decision 13)
- [ ] Verify `peyyala.com` in SES (DKIM CNAMEs in DNS)
- [ ] Request SES production access (leave the sandbox)
- [ ] Download the free GeoLite2 / DB-IP Lite city file (for "City, Country")

### Step 1: database
- [x] `docker-compose.yml` with PostgreSQL 18; `.env.local` `DATABASE_URL`
- [x] Drizzle in `shared/server/db/` (client, schema, migrate script); `drizzle.config.ts`
- [x] `pnpm db:up`, `db:generate`, `db:migrate` (real script), `db:migrate --pending`, `db:seed`, `db:studio`
- [x] Tables: settings, contacts, conversations, messages, attachments, blocked senders, rate limits, visits (`0000_init`; sign-in tables come with Step 2)
- [x] Seed: default settings rows (template, availability, email address); never overwrites a saved one
- [x] Delete `scripts/no-migrations.mjs`
- [x] Choice lists moved to `shared/choices.ts` (decision 9)

### Step 2: sign-in
- [ ] Sign-in tables (better-auth's generator) in a new migration
- [ ] better-auth with the Drizzle adapter and Google; `app/api/auth/[...all]/route.ts`
- [ ] Only `ADMIN_EMAIL`; anyone else lands on the wrong-account screen
- [ ] `requireAdmin()` used by the `(portal)` layout, every admin action and admin route
- [ ] `proxy.ts`: no session cookie on `/admin/*` (except login) → `/admin/login`
- [ ] Sign out from the profile menu
- [ ] Checked: signed out, wrong account, right account, expired session

### Step 3: settings and saving
- [ ] `shared/server/settings.ts` reads all settings from the database, cached and tagged
- [ ] Site reads template, availability and email address from it (replaces the hard-coded values in `site.ts`)
- [ ] Settings screen saves through server actions; site updates at once (`updateTag`)
- [ ] Email address rules from the admin plan (public address vs sending address)
- [ ] `SITE_TEMPLATE` kept only as the first value before anything is saved

### Step 4: contact form
- [ ] Form in "Say hi!" in every template (fields, hidden extras, thank-you state, errors)
- [ ] Server action: zod check, honeypot, rate limit, location lookup, saves contact + conversation + message
- [ ] Works without JavaScript; keyboard and screen-reader friendly
- [ ] Checked: valid, invalid, honeypot, too many tries

### Step 5: inbox data (no email yet)
- [ ] Inbox list, thread, folders, search, star, notes, status, archive, spam, delete read the database
- [ ] Each action in `admin-store.tsx` becomes a server action; sample data in `admin/mock/` deleted
- [ ] Dashboard's inbox card and counts from the database
- [ ] Form messages from Step 4 appear in the Inbox

### Step 6: sending email
- [ ] SES client; reply and new email send from the sending address with threading headers
- [ ] Attachments up to 10 MB
- [ ] Delivery events (SNS → `app/api/email/events`) set Delivered / Not delivered
- [ ] New-conversation alert to your Gmail
- [ ] Checked in the SES sandbox with verified addresses

### Step 7: receiving email
- [ ] Mail bucket, receipt rule set (save to S3, notify SNS), spam and virus scanning
- [ ] `app/api/email/inbound`: verify SNS signature, read from S3, parse, thread, save
- [ ] Attachments kept in S3, downloaded through short signed links
- [ ] HTML mail shown sanitised, remote images off; spam rules
- [ ] Re-process command for an email that failed (`pnpm email:reprocess <s3 key>`)
- [ ] Checked with a test receipt rule on a spare address before the MX switch

### Step 8: visitors
- [ ] Beacon from the site → `app/api/visit`; hash, bot filter, save
- [ ] Dashboard visitor numbers from the database; delete sample numbers
- [ ] Old rows cleaned up after 90 days

### Step 9: server prep
- [ ] New `.env` values set on the server with `env-set.sh` (list in 07)
- [ ] IAM policy for SES, mail bucket and attachments
- [ ] `deploy.sh`: migrations and backup-before-migrate back in
- [ ] Old `peyyala_prod` backed up, then emptied
- [ ] `.env.example` and README rewritten for the new app
- [ ] `docs/reference/` (old app) deleted or rewritten
- [ ] Build, lint, type checks; full run on the laptop

### Step 10: go live
- [ ] Merge to `main`; the deploy runs migrations, seed, build, health check
- [ ] Sign in at `https://peyyala.com/admin`; save settings; check the site changes
- [ ] Send the form from a phone; it lands in the Inbox; reply arrives by email
- [ ] Switch the MX record to SES; send from Gmail and Outlook; reply; check threading and spam placement
- [ ] Retire Brevo (key, DNS records, `MAIL_FROM`)
- [ ] Real-phone check of the site and admin
- [ ] Log the release in `logs/`
