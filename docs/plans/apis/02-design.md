# The design: `39-admin-apis.html`

A standalone design file like 35–37, in `C:\Users\J\source\design`, in the
same frame as Mail, Infra, the Notebook and Audit: top bar, grouped side menu,
one coloured module card per page. Dark and light. Sample data uses the real
endpoint lists from [01](01-inventory.md); CareDeck and Lineage endpoints are
made up until their code is on this laptop (marked "sample").

Lessons from Audit, applied:
- Lists are **one full-width table** with dropdowns at the top, 20 a page,
  and a search box.
- Products are **rows**, never columns, so the page grows with new products.
- A row opens a **full page with "← back"**, not a cramped side panel, because
  an endpoint has a lot to show.
- Settings have their own colour, a preview of what changes, Save and Undo.
- Never clip; fill 1440×900.

## The frame

- Top bar: Apps · app tile **APIs** · crumb `Infra · Mail · Notebook · Audit`
  · Search or jump (Ctrl K) · light/dark · avatar.
- Side menu:

| Group | Page | Hash |
|---|---|---|
| Home | Overview | `#overview` |
| APIs | Endpoints | `#endpoints`, `#endpoints/<id>` opens one |
| | Outside APIs | `#outside`, `#outside/<id>` |
| | Keys and secrets | `#keys` |
| | Unknown paths | `#unknown` |
| Settings | Slow and failing | `#rules` |
| | Alerts and keeping | `#alerts` |
| | Sources | `#sources` |

- Menu footer: "Read-only · no bodies, no secret values", Ctrl K hint, "Sample data".

## Overview

- **Today card:** one sentence ("41,870 calls today; 3 need you: the
  Cloudflare token expired, Xpensefy's export is slow, Bytenote's upload
  check is failing 4% of the time"), then **Needs you**: failing and slow
  endpoints, failing outside APIs, keys expiring within 30 days.
- **KPI strip:** endpoints, calls (24 h), error rate (5xx), p95 across all,
  outside APIs (with how many failing).
- **Products:** a row per product: endpoints, calls 24 h, p95, 5xx rate,
  slowest endpoint, hosted (shared-1 / Vercel), worst health. Click → Endpoints
  filtered to it.
- **Outside APIs:** a short list with health and the next key expiry.
- **Calls to us on a timer:** crons and webhooks, with their last run.

## Endpoints

- KPI strip: endpoints, calls, slow, failing, quiet (no calls in 7 days).
- Dropdowns: Product · Access · Health · When (24 h, 7 days, 30 days). Search
  over path, description and group.
- Table: method, path (pattern) with description under it, product, access,
  calls, p95, errors, a 24-hour sparkline, health. Grouped by product, then group.

## One endpoint (`#endpoints/<id>`)

"← All endpoints", the method and path, product and group, health chip,
"Open in code" (file path).

- **Summary strip:** calls, p50 / p95 / p99, error rate, last call, rate limit.
- **Calls** chart: per hour for 24 h (or per day), split 2xx / 4xx / 5xx.
- **Response time** chart: p50 and p95 lines with the slow threshold as a dashed line.
- **Statuses:** 200, 201, 400, 401, 403, 404, 429, 500… with counts.
- **Who may call it:** access, what each refusal means (401, 403 for the demo),
  rate limit and its key (IP or session).
- **Input:** fields from the schema: name, type, required, limits.
- **Touches:** database model; outside APIs it calls, with their share of the time.
- **Last errors:** time, status, masked path, how long it took. Never bodies.
- **Thresholds** in use for it (from Settings), with "Change".

## Outside APIs

- Table: service, direction (we call / calls us / both), used by (product
  chips), what for, signs in with, key expires, calls 24 h, p95, errors, health.
- **One service** (`#outside/<id>`): its keys, calls by product, response
  time, errors, quota and how much is used, cost, status page link, **what
  breaks if it's down**, and the endpoints that call it.

## Keys and secrets

One table of every credential: name, product, service, kind (API token,
OAuth client, IAM access key, shared secret, VAPID key, ping URL), where it
lives (`.env` on shared-1, Vercel env, GitHub secret), scope, created,
expires, last rotated, last used, status (Expired · Expires soon · Old · OK).
Values are never shown or stored.

## Unknown paths

Requests to paths no product has: scanners (`/wp-login.php`, `/.env`) and old
links. Grouped by path with counts and the products they hit. Only a few
per day are worth reading; the page says so.

## Settings

**Slow and failing:** starting values for every endpoint (slow = p95 over 800
ms; failing = 5xx over 2% with at least 20 calls), overridden per product, per
group or per endpoint (export allowed 3 s). Preview: "With these values, 2
endpoints would be slow and 1 failing today."

**Alerts and keeping:** where "needs you" goes (the launcher, an email at most
hourly), keys warn 30 days before expiry; minute numbers kept 14 days, hourly
13 months, error samples 30 days.

**Sources:** per product: its manifest (last deploy, endpoints), its traffic
source (Caddy on shared-1, or "on Vercel: none yet"), its outbound timer, the
daily key check; each with health and last read.
