# Backend

## Where it runs

| Thing | Choice | Why |
|---|---|---|
| Screens | Inside the peyyala admin app (`admin.peyyala.com/audit`), next to Infra, Mail and the Notebook | No extra app on a 2 GB server; one sign-in |
| Data | Its own database **`audit_prod`** on shared-1's Postgres 18 | Its own logins and grants (append-only), its own retention, backed up nightly like the others |
| Collector | A job in the same admin app, run every minute by a systemd timer (`audit-collect`) | One small loop; no queue to run |
| Sign-in | Google, `ADMIN_EMAILS` only, like the other admin apps | |

Add `audit_prod` to the projects table in
[hosting 03](../../hosting_december_2026/03-projects.md) (no port: it's
served by `peyyala`).

## Tables (in `audit_prod`)

### `audit_event`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint identity | Our id |
| `source_id` | text | Which source (`xpensefy.admin_activity`, `server.deploy`…) |
| `source_ref` | text | The row's id in its source; `unique (source_id, source_ref)` so copying twice does nothing |
| `occurred_at` | timestamptz | When it happened (UTC) |
| `received_at` | timestamptz | When the collector copied it |
| `product` | text | `peyyala`, `caredeck`, `xpensefy`, `lineage`, `bytenote`, `onefold`, `shared` |
| `portal` | text | Where in the product it happened: `customer`, `admin` (B2B products: CareDeck, Onefold; and peyyala's admin apps), `site` (peyyala.com); null for server events. Set by the source's mapper |
| `kind` | text | `admin`, `customer`, `platform`, `server` |
| `action` | text | The key, e.g. `account.suspended` ([01](01-events.md)) |
| `outcome` | text | `ok`, `failed`, `refused` |
| `severity` | text | `info`, `notice`, `warning`, `critical` (from the action, [01](01-events.md#severity)) |
| `actor_type` | text | `admin`, `customer`, `staff`, `platform`, `system`, `anonymous` (not signed in, e.g. the contact form; never listed in People) |
| `actor_id` | text | The product's user id (e.g. `US-00000123`), or the script name |
| `actor_name` | text | Name or email at the time; removed when the customer is deleted |
| `target_type`, `target_id`, `target_name` | text | What it was done to |
| `org_id`, `org_name`, `scope_id`, `scope_name` | text | Onefold's organisation and group/church; CareDeck's clinic |
| `reason` | varchar(500) | Why, when the product asks (suspensions, support access) |
| `changes` | jsonb | `[{ field, from, to }]`; never content |
| `ip_short` | text | `49.37.12.x` |
| `client` | text | "Chrome on Android", not the whole user agent |
| `attempt` | text | Ties events of one try together (sign-in, deploy) |
| `detail` | jsonb | Anything else small: commit, size, S3 key, duration |

Indexes: `(occurred_at desc)`, `(product, occurred_at desc)`,
`(kind, occurred_at desc)`, `(actor_id, occurred_at desc)`,
`(target_id, occurred_at desc)`, `(severity, occurred_at desc) where severity in ('warning','critical')`,
and a text-search index over the sentence fields for the search box.

### `audit_source`

One row per source: `id`, `product`, `kind`, `how` (`db`, `script`, `api`),
`cursor` (the last id or time read), `last_read_at`, `last_event_at`,
`last_error`, `enabled`, `read_every` (seconds). The Sources page shows and
edits this table.

### Settings tables

Everything the Settings pages change lives in data, so nothing is fixed in
code. Each table has `changed_at` and `changed_by`.

| Table | One row per | Columns |
|---|---|---|
| `audit_retention` | kind + product (every product has its own row; no all-products value, so one change can't overwrite the others) | `kind`, `product` (required), `keep_days` (null = forever), `pending_from` (when a shortened value takes effect), `previous_days` (for Undo) |
| `audit_event_rule` | action + product (one row per product; no all-products value) | `action`, `product` (required), `kind`, `sentence`, `recorded` (bool), `severity`, `email` (`off`, `each`, `hourly`, `daily`), `locked` (bool: can't be turned off) |
| `audit_privacy` | setting + product (one row per product) | `key` (`ip_parts`, `client`, `deleted_customer`), `product` (required), `value` |
| `audit_alert_to` | address | `email` |

`audit_event_rule` **replaces the fixed severity table**: the collector looks
up each event's action there for its kind, sentence, severity and whether to
keep it. The mapper table (below) only turns a source's own values into our
action keys.

Guards are enforced in the database as well as the screens: a CHECK keeps
`keep_days` at 30 or more, and a trigger refuses `recorded = false` on rows
with `locked = true`. Starting rows come from a seed file: the values in
[00](00-overview.md#settings) and [01](01-events.md).

## Logins (Postgres roles)

| Role | Can | Used by |
|---|---|---|
| `audit_app` | SELECT on `audit_prod` | The Audit screens |
| `audit_settings` | SELECT, UPDATE on the settings tables and `audit_source.enabled`/`read_every`; INSERT on `audit_event` (for `audit.setting_changed`) | The Settings pages' save, in the same transaction as its event |
| `audit_collector` | SELECT, INSERT on `audit_event`; SELECT, UPDATE on `audit_source` | The collector |
| `audit_writer` | INSERT on `audit_event` only | Server scripts |
| `audit_retention` | DELETE on `audit_event` older than retention; UPDATE of `actor_name` for deleted customers | Nightly retention job |
| `<product>_audit_reader` | SELECT on that product's audit tables only, **in the product's database** | The collector, one per product |

Plus a trigger on `audit_event` that refuses UPDATE and DELETE unless the
session is `audit_retention`. Nobody, including the app, can edit history.

## The collector

Every minute, for each enabled source:

1. Skip it if it's off, or if it was read less than `read_every` ago.
2. Read rows newer than its `cursor` (max 500).
3. Turn each into the shared shape with that source's **mapper**, then look
   up the product's `audit_event_rule` row for
   kind, sentence and severity. If `recorded` is off, drop it.
4. Apply the event's product's privacy settings (IP parts, browser name).
5. `INSERT … ON CONFLICT (source_id, source_ref) DO NOTHING`.
6. Move the cursor; record `last_read_at`, or `last_error` if it failed.

Settings are read once per run, so a change takes effect within a minute.

**Mappers are a table, not code per event** (practice 01): one row per
source action → `{ action, kind, sentence, target fields }`. Example:

| Source | Their value | Our action | Kind |
|---|---|---|---|
| `xpensefy.admin_activity` | `account_suspended` | `account.suspended` | admin |
| `xpensefy.admin_activity` | `category_updated` | `category.updated` | admin |
| `bytenote.customer_log` | `sign_in_failed` | `signin.failed` | customer |
| `onefold.audit_event` | `hk_open` | `hk_open` | platform |

Kind, sentence and severity come from `audit_event_rule`, which the
Settings pages edit.

A source that fails stays behind and catches up later; nothing is lost
because each product still has its own copy.

## Product side

| Product | Today | To do |
|---|---|---|
| Xpensefy | `AdminActivity` | Keep it; add the missing types to `ActivityType`; add a `CustomerLog` like Bytenote's for account events and family sharing |
| Bytenote | `AdminActivity`, `CustomerLog` | Keep them; add the missing types ([01](01-events.md#bytenote)) |
| Onefold | Sample data only | Build its `audit_event` **in the shared shape** from day one (its backend is next anyway); its own screens read it, scoped by organisation |
| peyyala | none | `audit_event` in the shared shape in `peyyala_prod`, written by the admin apps |
| CareDeck, Lineage | [check] | Read their code first; prefer the shared shape |

New products start with the shared shape, so they need no mapper.
Xpensefy and Bytenote can move to it later; not needed for the Audit app.

Every product writes its audit row **in the same database transaction** as
the change itself, so a change can't happen without its record.

## Server scripts

A tiny helper on shared-1, `/usr/local/bin/audit-event`, that inserts one
row as `audit_writer`:

```
audit-event --product caredeck --action deploy.succeeded --actor github:joshva \
            --target "caredeck-prod" --detail '{"commit":"9318804","seconds":74}'
```

| Script | Writes |
|---|---|
| `deploy.sh` (each project) | `deploy.started`, then `deploy.succeeded` or `deploy.failed`, `migration.applied`, `deploy.rolled_back` |
| `c7-backups.sh` | `backup.succeeded` / `backup.failed` per database |
| restore test script | `restore.tested` |
| `c5-project-home.sh`, `c6-project-database.sh`, the removal steps | `project.added`, `project.removed` |
| `env-set.sh` | `env.changed` (names only) |
| `c4-caddy.sh` | `caddy.reloaded` |
| `c8-alerts.sh` | `alert.fired`, `alert.cleared` |
| `audit-auth` timer, every 5 min | `ssh.signin`, `sudo.used` from `auth.log` |
| boot hook, unattended-upgrades hook | `server.rebooted`, `updates.applied` |

If the insert fails (database down), the helper appends the line to
`/var/log/audit-pending.log`; the collector picks that file up next time.

## Outside services

The collector polls each with a read-only token kept in the admin app's `.env`.

| Service | Gives | How | Cost | To check |
|---|---|---|---|---|
| AWS CloudTrail event history | Console sign-ins, IAM, keys, S3 policies, Lightsail changes (last 90 days) | `LookupEvents` with a read-only IAM user `audit-reader` | Free (management events) | Rate limit is low (about 2 calls a second); one call a minute is fine |
| GitHub | Workflow runs (deploys, failed CI) | REST API, fine-grained read-only token | Free | |
| Vercel | Production deployments of Xpensefy, Lineage, Bytenote | REST API `GET /v6/deployments`, read-only token | Free on Hobby | Whether Hobby can use webhooks instead of polling |
| Cloudflare | DNS and setting changes in the peyyala.com zone | Audit logs API, read-only token | [check] free plan includes it | |
| UptimeRobot | Site down / up | API or webhook | Free plan | Whether the free plan has webhooks; else poll |
| healthchecks.io | Backup missed | Its API or a webhook to the admin app | Free | |
| SES | Sending paused, reputation | Already watched by Mail; Mail writes `mail.sending_paused` | | |

Sources on Vercel and Neon (Xpensefy, Bytenote, Lineage today) are read
over the internet with their `<product>_audit_reader` login; once they move
to shared-1 the same login works locally.

## Retention job

`audit-retention`, nightly, as `audit_retention`: for each row of
`audit_retention` (one per kind and product), delete events of
that kind older than `keep_days`, skipping any value still inside its 7-day
`pending_from` wait. It writes one `audit.retention_run` event with the
counts. Deleted customers: replace `actor_name` with "Deleted user …" as
`audit_privacy.deleted_customer` says.

## Alerts

Events whose rule has `email` set send through SES to `audit_alert_to`:
every time, at most once an hour per action, or in a daily summary. Starting
values: critical events, at most once an hour. All changeable in Settings ›
Severity and alerts. This doesn't replace UptimeRobot and
healthchecks.io: those still alert even when the server itself is down.

## Backups

`audit_prod` is one more database in the nightly backup and the restore
test. Its own backup writes `backup.succeeded` into itself; healthchecks.io
covers the case where it can't.
