# APIs app: overview

One place listing **every API in every product, and every outside API we
use**: what each one does, who may call it, how often it's called, how fast it
answers, and how often it fails.

Written 2026-12-09. Nothing is built yet. The first step is the design
(`C:\Users\J\source\design\39-admin-apis.html`), then the backend in phases
([04](04-build-order.md)).

| File | What's in it |
|---|---|
| 00-overview.md | This page: what it is, what it covers, where the numbers come from |
| [01-inventory.md](01-inventory.md) | Every endpoint and outside API that exists today, product by product |
| [02-design.md](02-design.md) | The screens of `39-admin-apis.html` |
| [03-backend.md](03-backend.md) | The manifest, the log reader, the outbound timer, the tables |
| [04-build-order.md](04-build-order.md) | Phases, checklist, open questions |
| [logs/](logs/) | Work log, one file per day |

## What it covers

| Kind | What | Examples |
|---|---|---|
| **Our endpoints** | Every route a product answers under `/api/` | `POST /api/customer/expenses` (Xpensefy), `PUT /api/customer/vault/items/[id]` (Bytenote) |
| **Outside APIs we call** | Services our code calls | Google sign-in, Upstash Redis, AWS S3 and SES, Web Push, Cloudflare, GitHub, Vercel, healthchecks.io |
| **Outside callers** | Services that call *our* endpoints | Vercel Cron, cron-job.org, AWS SNS, UptimeRobot |
| **Keys and secrets** | Every credential those use: its *name*, where it lives, when it expires | `UPSTASH_REDIS_REST_TOKEN`, the Cloudflare API token, `CRON_SECRET` |

For each **endpoint**:

| Detail | Example |
|---|---|
| Method and path, product, group | `GET /api/customer/expenses/export`, Xpensefy, Customer expenses |
| What it does | "Download every expense and refund as a CSV file" |
| **Who may call it (auth)** | Open · Signed in · Signed in, not the demo · Admin (role + `ADMIN_EMAILS`) · Cron secret · Webhook signature · Local development only |
| Rate limit | "5 a minute per session" (from the product's rate-limit rules) |
| Input | The body and query fields, from the zod schema: name, type, required, limits |
| What it touches | The database model, and the outside APIs it calls (S3, Upstash…) |
| **Calls** | Per minute, hour and day; by status (2xx, 4xx, 5xx, and 401, 403, 429 named) |
| **Response time** | p50, p95, p99; the slowest calls |
| Errors | Error rate, the last errors (status, time, masked path), never bodies |
| Where in the code | `src/app/api/customer/expenses/export/route.ts` |
| Health | OK, Slow, Failing, Quiet (no calls), Planned (not built), Unknown (no numbers yet) |

For each **outside API**: what we use it for, which products use it, how
we sign in to it (key type), when that key expires, calls, response time, errors,
its quota and how much is used, what it costs, and what breaks if it's down.

## What it is not

| Not this | That lives in |
|---|---|
| Whether a server or site is up | Infra (whole apps, memory, CPU, uptime) |
| Who did what (an admin suspended someone) | Audit |
| What a request or answer *said* | Never. Only method, path pattern, status, time and size |
| Secret values | Never. Only the secret's name, where it's kept and its dates |
| A tool to *call* the APIs (like Postman) | Not planned; see open question 5 in [04](04-build-order.md) |

## Where the numbers come from, in one picture

```
 each product's repo                                   apis_prod (on shared-1)
 ┌──────────────────────────────┐  at deploy:          ┌──────────────────────┐
 │ src/server/routes (registry) │  api-manifest.json ─▶ │ api_endpoint         │
 │  method, path, group, auth,  │                       │  one row per route   │
 │  zod schema, model           │                       │ api_minute           │   APIs app
 │ rate-limit rules             │                       │  calls, statuses,    │ ─▶ (read-only screens,
 │ instrumentation.ts ──────────┼── pm2 log line ──┐    │  time buckets        │     settings)
 │  times every outside call    │   once a minute  │    │ api_outbound_minute  │
 └──────────────────────────────┘                  │    │ api_error_sample     │
 Caddy on shared-1: one JSON line per request ─────┼──▶ │ api_credential       │
   (method, path, status, duration, size)          │    └──────────────────────┘
                                     collector, every minute (reads both logs,
                                     matches paths to endpoints, adds up)
 daily key check: Cloudflare, GitHub, AWS key ages ──▶ api_credential
```

- **The list** comes from code, so it can't drift: Bytenote and Xpensefy
  already refuse any `/api` path that isn't in their registry (404). A deploy
  writes the registry out as `api-manifest.json`.
- **Calls and times** come from Caddy's access log, which already exists for
  every site on shared-1. No change to the products.
- **Outside calls** are timed by one `instrumentation.ts` per product that
  listens to Node's built-in `fetch` and `http` events. Nobody has to wrap
  each call.
- Products still on **Vercel** (today Xpensefy, Bytenote, Lineage) get the list
  but no traffic numbers until they move (open question 2).

## Rules

1. **Read-only.** The app never calls a product's endpoints and never changes them.
2. **No content.** No bodies, no query values, no cookies, no tokens. Paths are
   stored as their pattern (`/api/customer/expenses/[id]`); the id is dropped.
3. **No secret values.** A key's name, where it lives, its scope and dates; never the key.
4. **Everything configurable** like Audit: what counts as slow or failing,
   alerts and how long numbers are kept are settings, with starting values in code.
5. **The list follows the code.** Add a route without a registry entry and
   the product answers 404, so the list can't fall behind.
