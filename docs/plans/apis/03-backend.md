# The backend

Four parts: the **manifest** (what exists), the **request reader** (calls
and times), the **outbound timer** (outside APIs) and the **key check**.
All of it lands in `apis_prod` on shared-1; the APIs pages in the peyyala
admin read it.

## 1. The manifest: the list, from code

Each product gets `scripts/api-manifest.ts`, run by `deploy.sh` after the build:

1. Import `allRoutes` from `src/server/routes`.
2. For each route write `method`, `path`, `group`, `description`, `model`,
   `access`, the input as JSON Schema (`z.toJSONSchema()`, zod 4), the rate-limit
   rule it falls under (run the rule's own `matches()`), and the file
   (`src/app` + path + `/route.ts`).
3. Save `api-manifest.json` with the commit, and send it to the APIs app
   (`POST /api/apis/manifest`, signed with the product's deploy secret).

Changes to the products, small and the same in each (DRY):

| Change | Why |
|---|---|
| Add `access` to `RouteDefinition` (`open`, `customer`, `editor`, `admin`, `cron`, `webhook`, `dev`) | One field instead of `auth` + `role` + which helper the handler calls |
| A test: every `route.ts` export has a registry entry with the same `access` as the helper it calls | So the manifest can't be wrong |
| Export the rate-limit `rules` | So the manifest can name each endpoint's limit |
| peyyala and Onefold adopt the same registry | Same list, same 404 for unknown paths |

An endpoint that disappears from a new manifest is kept as **Removed** (with
its numbers) for 30 days, so a removed route still shows if something calls it.

## 2. The request reader: calls and times

Caddy already writes one JSON line per request to `/var/log/caddy/<id>.log`
([hosting 08](../../hosting_december_2026/08-logs-and-monitoring.md)). Caddy
redacts cookies and `Authorization` by default. The collector (a systemd timer,
every minute, as the `apis` user, read access to the log folder) reads new
lines from the last offset and, for paths under `/api/`:

1. Matches `method + path` against the product's manifest (same matching as
   `findRoute`). No match → **unknown path**, counted by path (truncated to 120
   characters, query dropped).
2. Adds to that endpoint's minute: count, count per status, the time in a
   bucket (≤25, 50, 100, 200, 400, 800, 1600, 3200 ms, over), bytes out.
3. For a 5xx (and 401/403/429 at most 20 an hour) keeps an **error sample**:
   time, status, duration, the path pattern. Never the query, body or IP.

p50/p95/p99 come from the buckets (interpolated within one), which is
precise enough to tell 120 ms from 900 ms and costs one row per endpoint-minute.

## 3. The outbound timer: outside APIs

One `instrumentation.ts` per product (Next runs `register()` once at start):

- Subscribes to Node's `diagnostics_channel`: `undici:request:create` /
  `undici:request:headers` (every `fetch`, so Upstash, Google, web-push) and
  `http.client.request.start` / `http.client.response.finish` (the AWS SDK).
- Maps the host to a service with one table (`*.upstash.io` → Upstash,
  `oauth2.googleapis.com` → Google, `*.s3.ap-south-1.amazonaws.com` → S3,
  `fcm.googleapis.com` / `updates.push.services.mozilla.com` /
  `web.push.apple.com` → Web Push…). Unknown hosts are counted as "other: host".
- Keeps counts and buckets in memory; once a minute writes one log line
  `{"apis":"outbound","svc":"upstash","n":312,"err":0,"b":[…]}` to stdout, which
  pm2 keeps. The collector reads it like Caddy's log.
- Never the URL path, query or body; only host, status class and time.

Server scripts (backups → healthchecks.io, collector → Cloudflare/GitHub)
use the same idea in a small shell helper `apis-call <svc> <cmd…>` that times
the call and appends one line.

## 4. The key check, daily

| Key | How its date is known |
|---|---|
| Cloudflare API token | `GET /user/tokens/verify` returns `expires_on` and status |
| GitHub token | the `github-authentication-token-expiration` response header |
| AWS access keys | `iam:ListAccessKeys` → created date (age) |
| Others (Google secret, VAPID, `CRON_SECRET`, Upstash) | entered by hand: created, rotate-by date |

Writes `api_credential` rows; a key that fails its check (401) is **Expired**
at once, which is the Cloudflare case in the sample.

## Tables (`apis_prod`)

| Table | One row per | Kept |
|---|---|---|
| `api_product` | product: id, name, hosted, manifest commit | – |
| `api_endpoint` | endpoint: product, method, path, group, description, model, access, schema (json), limit, file, status (live, planned, removed) | while live, then 30 days |
| `api_minute` | endpoint × minute: calls, `s2xx`, `s3xx`, `s4xx`, `s5xx`, `s401`, `s403`, `s404`, `s429`, buckets `int[10]`, bytes | 14 days |
| `api_hour` | endpoint × hour: the same, added up | 13 months |
| `api_error_sample` | sampled error: endpoint, time, status, ms, path pattern | 30 days |
| `api_unknown_day` | unknown path × product × day: count, statuses | 30 days |
| `api_service` | outside API: name, direction, what for, hosts, status page, quota, cost | – |
| `api_outbound_minute` | service × product × minute: calls, errors, buckets | 14 days, hourly 13 months |
| `api_credential` | credential: name, product, service, kind, where, scope, created, expires, rotated, last used, status | – |
| `api_setting` | setting: scope (all, product, group, endpoint), key, value, changed by/at | – |
| `api_source` | source: product, kind (manifest, caddy, outbound, keys), offset, last read, health | – |

Size: about 150 endpoints, a few thousand non-empty minutes a day:
a few MB a month. Not backed up nightly; the manifest and settings are
(they're small), the numbers can be lost.

## Alerts and "needs you"

The collector checks the settings every 5 minutes and writes "needs you"
items the launcher (38) reads, e.g. "Xpensefy export is slow: p95 2.4 s for
the last hour". Email, at most hourly, only for **Failing** and **Expired**.
Each alert is also an Audit event (`apis.alert`), so it's on record.

## Hosting

The APIs pages live in the peyyala admin app at `admin.peyyala.com/apis`,
behind its Google sign-in, like Audit. The collector is one more systemd
timer on shared-1 (about 30 MB of memory while it runs).
