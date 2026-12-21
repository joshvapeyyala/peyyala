# What exists today

Read from the repos on 2026-12-09. Bytenote and Xpensefy keep every endpoint
in a **route registry** (`src/server/routes/`, type `RouteDefinition`: method,
path, group, description, model, auth, role, zod schema). Their API chain in
`src/proxy.ts` runs rate limit → validation (unknown path = 404) → auth for
every `/api` request, so the registry is complete by construction.

| Product | Endpoints | Where they're listed | Hosted | Notes |
|---|---|---|---|---|
| peyyala.com | 1 live, 6 planned | not yet (only `/api/health`) | shared-1 (December) | Planned routes from [backend 00](../backend/00-overview.md); admin writes use server actions |
| Bytenote | 53 | registry | Vercel | Next 16.4, Prisma, better-auth |
| Xpensefy | 42 | registry | Vercel | Next 16.3, Prisma, better-auth |
| Onefold | 0 | `src/server/routes/` folders exist, empty | not deployed | "the backend comes after the UI" |
| CareDeck | to check | code not on this laptop | moves to shared-1 in December | |
| Lineage | to check | code not on this laptop | Vercel | |

## Who may call an endpoint

Every endpoint gets one **access** value. Today it's spread over the
registry's `auth` and `role`, the helper the handler calls, and the cron check;
the manifest ([03](03-backend.md)) makes it one field.

| Access | Meaning | Today's check |
|---|---|---|
| Open | Anyone | none (rate limit only) |
| Customer | Signed in; the demo account may read | `requireApiUser()` |
| Editor | Signed in, not the demo account (demo gets 403) | `requireApiEditor()` |
| Admin | Admin role **and** email on `ADMIN_EMAILS` | `requireApiAdmin()` |
| Cron | Called by a scheduler with `Authorization: Bearer CRON_SECRET` | `CRON_SECRET` in the handler |
| Webhook | Called by a service that signs its request | SNS signature (peyyala, planned) |
| Dev | Local development only; 404 in production | `DEV_LOGIN` / `NODE_ENV` |

## Rate limits (Upstash, sliding window)

| Rule | Xpensefy | Bytenote | Counted per |
|---|---|---|---|
| auth (`/api/auth/*`) | 30 a minute | 30 a minute | IP |
| demo (`POST /api/demo`) | 10 an hour | 10 an hour | IP |
| export (`GET /api/customer/expenses/export`) | 5 a minute | – | session |
| uploads (`POST /api/customer/uploads`) | – | 30 per 10 minutes | session |
| writes (any non-GET under `/api/customer/` or `/api/admin/`) | 60 a minute | 120 a minute | session |

If Upstash is slow (over 1 s) or down, requests are let through.

## peyyala.com

| Method | Path | Access | What | Status |
|---|---|---|---|---|
| GET | `/api/health` | Open | App and database are up | live |
| GET, POST | `/api/auth/[...all]` | Open | better-auth: Google sign-in for the admin | planned |
| POST | `/api/email/inbound` | Webhook | SNS: new mail arrived (read from S3, thread, save) | planned |
| POST | `/api/email/events` | Webhook | SNS: Delivered, Bounce, Complaint | planned |
| GET | `/api/files/[id]` | Admin | Redirect to a signed link for an attachment | planned |
| POST | `/api/visit` | Open | Visitor beacon: hash, bot filter, save | planned |

Admin saves and the contact form are **server actions**, not routes. They
have no URL of their own in Caddy's log (they POST to the page), so they're
listed by name only. See open question 4.

## Bytenote (53)

| Group | Method | Path | Access |
|---|---|---|---|
| Auth | GET, POST | `/api/auth/[...all]` | Open |
| Demo | POST | `/api/demo` | Open |
| | GET | `/api/cron/demo` | Cron (Vercel, 00:05 UTC) |
| Dev | POST | `/api/dev/login` | Dev |
| | POST | `/api/dev/vault` | Dev |
| Account | PATCH, DELETE | `/api/customer/account` | Editor |
| | GET | `/api/customer/account/export` | Customer |
| Topics | POST | `/api/customer/topics` | Editor |
| | PATCH, DELETE | `/api/customer/topics/[id]` | Editor |
| Checklist | POST | `/api/customer/topics/[id]/items` | Editor |
| | PATCH, DELETE | `/api/customer/topics/[id]/items/[itemId]` | Editor |
| | PUT | `/api/customer/topics/[id]/items/[itemId]/status` | Editor |
| | PATCH, DELETE | `/api/customer/topics/[id]/parts/[partId]` | Editor |
| Notes | POST | `/api/customer/topics/[id]/notes` | Editor |
| | PATCH, DELETE | `/api/customer/topics/[id]/notes/[noteId]` | Editor |
| | PUT | `/api/customer/topics/[id]/notes/[noteId]/item` | Editor |
| | PUT | `/api/customer/topics/[id]/notes/[noteId]/translations/[language]` | Editor |
| Glossary | POST | `/api/customer/terms` | Editor |
| | PATCH, DELETE | `/api/customer/terms/[id]` | Editor |
| Journal | PUT | `/api/customer/journal/[date]` | Editor |
| | PUT | `/api/customer/journal/diaries/[year]` | Editor |
| Kitchen | POST | `/api/customer/recipes` | Editor |
| | PATCH, DELETE | `/api/customer/recipes/[id]` | Editor |
| | POST | `/api/customer/recipes/[id]/attempts` | Editor |
| Uploads | POST | `/api/customer/uploads` | Editor (calls S3: presign) |
| | POST | `/api/customer/uploads/[id]/complete` | Editor (calls S3: HeadObject) |
| | GET | `/api/customer/uploads/[id]` | Customer (redirects to S3) |
| | GET | `/api/cron/uploads` | Cron (Vercel, 00:35 UTC) |
| Vault | GET, POST | `/api/customer/vault` | Customer / Editor |
| | POST | `/api/customer/vault/methods` | Editor |
| | PATCH | `/api/customer/vault/methods/[id]` | Customer |
| | PUT, DELETE | `/api/customer/vault/bytenote` | Editor |
| | POST | `/api/customer/vault/items` | Editor |
| | POST | `/api/customer/vault/items/import` | Editor |
| | PUT, DELETE | `/api/customer/vault/items/[id]` | Editor |
| | GET | `/api/customer/vault/recovery/key` | Customer |
| | POST, DELETE | `/api/customer/vault/recovery` | Editor |
| | POST | `/api/customer/vault/recovery/complete` | Editor |
| Admin | PATCH | `/api/admin/users/[id]/status` | Admin |
| | PATCH | `/api/admin/vault-recoveries/[id]` | Admin |
| | PUT | `/api/admin/settings/[key]` | Admin |

## Xpensefy (42)

| Group | Method | Path | Access |
|---|---|---|---|
| Auth | GET, POST | `/api/auth/[...all]` | Open |
| Demo | POST | `/api/demo` | Open |
| Cron | GET | `/api/cron/daily-reminder` | Cron (cron-job.org, hourly; sends Web Push) |
| Profile | PATCH | `/api/customer/profile` | Editor |
| | PATCH | `/api/customer/profile/preferences` | Editor |
| Expenses | GET, POST | `/api/customer/expenses` | Customer / Editor |
| | PATCH, DELETE | `/api/customer/expenses/[id]` | Editor |
| | GET | `/api/customer/expenses/export` | Customer |
| Categories | POST | `/api/customer/categories` | Editor |
| | PATCH, DELETE | `/api/customer/categories/[id]` | Editor |
| Budgets | PUT | `/api/customer/budgets/monthly` | Editor |
| | PUT | `/api/customer/budgets/categories/[categoryId]` | Editor |
| Events | POST | `/api/customer/events` | Editor |
| | PATCH, DELETE | `/api/customer/events/[id]` | Editor |
| | POST | `/api/customer/events/[id]/people` | Editor |
| | DELETE | `/api/customer/events/[id]/people/[personId]` | Editor |
| | POST | `/api/customer/events/[id]/contributions` | Editor |
| | DELETE | `/api/customer/events/[id]/contributions/[contributionId]` | Editor |
| | POST | `/api/customer/events/[id]/entries` | Editor |
| | PATCH, DELETE | `/api/customer/events/[id]/entries/[entryId]` | Editor |
| Family | POST | `/api/customer/family` | Editor |
| | DELETE | `/api/customer/family/[familyId]` | Editor |
| | POST | `/api/customer/family/[familyId]/leave` | Editor |
| | PUT | `/api/customer/family/[familyId]/privacy` | Editor |
| | POST | `/api/customer/family/[familyId]/invites` | Editor |
| | POST | `/api/customer/family/invites/[id]/renew` | Editor |
| | DELETE | `/api/customer/family/invites/[id]` | Editor |
| | PUT | `/api/customer/family/members/[id]/nickname` | Editor |
| | DELETE | `/api/customer/family/members/[id]` | Editor |
| | POST | `/api/customer/family/join` | Editor |
| Reminder | PATCH | `/api/customer/reminder` | Editor |
| | POST, DELETE | `/api/customer/reminder/devices` | Editor |
| Admin | POST | `/api/admin/categories` | Admin |
| | PATCH | `/api/admin/categories/[id]` | Admin |
| | PATCH | `/api/admin/users/[id]/status` | Admin |

## Outside APIs

From the code (imports, env names) and the hosting and audit plans.

| Service | Direction | Used by | What for | Signs in with (env name) | Expires |
|---|---|---|---|---|---|
| Google OAuth | we call | Xpensefy, Bytenote, peyyala (planned) | Sign-in: token exchange, profile | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no (rotate by hand) |
| Upstash Redis | we call | Xpensefy, Bytenote | Rate-limit counts | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | no |
| AWS S3 | we call | Bytenote (uploads), peyyala (mail attachments), backups | Presigned links, HeadObject, backup copies | IAM user per project (access key) | key age, rotate yearly |
| AWS SES | we call | peyyala (Mail) | Send mail | IAM user | key age |
| AWS SNS | calls us | peyyala (planned) | Inbound mail, delivery events | signature check | – |
| Web Push (FCM, Mozilla, Apple) | we call | Xpensefy | Daily reminder | VAPID keys (`NEXT_PUBLIC_VAPID_PUBLIC_KEY` + private) | no |
| Cloudflare API | we call | Audit collector, DNS scripts | DNS, audit logs | API token | yes (set on the token) |
| GitHub API | we call | Audit collector, deploys | Pushes, workflow runs | fine-grained token | yes |
| Vercel API | we call | Audit collector | Deployments on Vercel | token | optional |
| healthchecks.io | we call | backup scripts on shared-1 | "backup finished" pings | ping URL (secret in the URL) | no |
| UptimeRobot | both | all sites | Calls `/api/health` every 5 min; its API read by Audit | read-only API key | no |
| cron-job.org | calls us | Xpensefy | Hourly `/api/cron/daily-reminder` | `CRON_SECRET` | no (rotate by hand) |
| Vercel Cron | calls us | Bytenote | `/api/cron/demo`, `/api/cron/uploads` | `CRON_SECRET` | no |
| AWS CloudTrail / IAM | we call | Audit collector | Account events, key ages | read-only IAM user | key age |
