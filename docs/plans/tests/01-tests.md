# What gets tested

Read from the repos on 2026-12-09, building on the endpoint lists in
[apis/01-inventory.md](../apis/01-inventory.md). No product has tests today.

| Product | Endpoints | Generated API checks | Production signs in as | Hand-written | Code here |
|---|---|---|---|---|---|
| peyyala.com | 1 live, 6 planned | from the registry once adopted (APIs Phase 2) | signed out (admin is Google only) | public pages, contact form | yes |
| Xpensefy | 42 | about 125 | demo (`POST /api/demo`), read-only, **never reset** | expenses, events, family, export | yes |
| Bytenote | 53 | about 160 | demo (`POST /api/demo`), read-only, reset nightly (`/api/cron/demo`) | topics, notes, journal, kitchen, vault | yes |
| CareDeck | to check | none until the code is here | signed out | public pages only | no |
| Lineage | to check | none until the code is here | signed out | public pages only | no |
| Onefold | 0 (UI only) | none (no backend yet) | not deployed: local only | site templates, admin portal screens | yes |

## Generated API checks

Every check is a row in one table in the test kit; each endpoint gets the
checks whose rule matches it (practice 01: data, one loop). The access value
comes from the registry: `access` once APIs Phase 2 adds it, until then from
`auth` + `role` + the path (`/api/cron/`, `/api/dev/`).

| Check | Applies to | Expects | Production | Local |
|---|---|---|---|---|
| **Signed out** | every access except Open | 401 (Dev: 404 in production) | GET only | every method |
| **Demo account** | Customer (GET) | 2xx | yes | yes |
| | Editor, Admin | 403 | yes (see "why it's safe") | yes |
| **Bad input** | endpoints with a `body` or `query` schema | 400 with the zod error shape | yes: validation runs before auth, so nothing is reached | yes |
| **Wrong method** | each path | 405 or 404, never 2xx | GET-able paths only | yes |
| **Unknown path** | one per group (`/api/customer/expenses-x`) | 404 | yes | yes |
| **Cron without the secret** | Cron | 401 | yes | yes |
| **Time** | every endpoint the demo can call | p95 of 3 calls under the APIs app's slow limit | yes | no (laptops differ) |
| **Rate limit** | one per rule | 429 after the limit | no (would lock the demo out) | yes |

**Bad input** is built from the schema itself: for each required field, one
request without it; for each typed field, one with the wrong type (a string
for a number, 201 characters for a 200 limit). The registry has input schemas
only (`body`, `query`), not answer schemas, so the **shape of answers** is
checked by hand-written tests, not generated (open question 7).

**Why the demo checks are safe on production.** A demo request to an Editor
endpoint should get 403 before the handler runs. If a bug lets it through,
the write lands in the demo account, which Bytenote resets every night.
Xpensefy's demo never resets (open question 4), so until it does:
- PATCH and DELETE checks use an id that doesn't exist
  (`/api/customer/expenses/test-none`): if access let them through, the
  handler would answer 404 and change nothing.
- POST and PUT checks run **locally only**. A body that fails validation
  can't stand in, because validation runs *before* the access check
  (rate limit → validation → auth), so it would never reach the 403.

Signed-out **writes** run locally only everywhere: a bug there would write as nobody.

The **counts** above: Xpensefy 42 endpoints → about 42 signed out, 42 demo,
26 bad input, 9 unknown path, 1 cron, ~5 time; Bytenote likewise.

## Hand-written flows

Each flow is one `test()` with `test.step()`s, tagged `@prod` when it is safe
on production (reads only, or expects a refusal). Untagged flows run locally.

### peyyala.com

| Flow | Prod | Steps |
|---|---|---|
| Home to a case study | ✓ | home → Work → open a case study → back |
| Switch Clay / Clean | ✓ | the theme switch keeps the page and remembers the choice |
| Contact form checks its fields | ✓ | empty submit shows the errors; **never sends** on production |
| Contact form sends | | fill, send, "Thanks" shows; the message is in local Mail |
| Admin signs in and replies | | dev login → Mail → reply → it's in Sent (after the backend) |

### Xpensefy

| Flow | Prod | Steps |
|---|---|---|
| Open the demo | ✓ | landing → "Try the demo" → dashboard with this month's total |
| Demo can't add | ✓ | Add expense → the "demo is read-only" message, nothing saved |
| Filter a month | ✓ | pick November → the list and the total change |
| Export CSV | ✓ | download arrives within 5 s and has a header row |
| Add, change and delete an expense | | dev login → add ₹250 Food → edit to ₹300 → delete |
| Budget warning | | set ₹1,000 for Food → add ₹900 → the 90% warning shows |
| Event with people | | new trip → add 2 people → a cost → the split is right |
| Family invite | | start a family → invite → open the link in a second browser → joined |
| Daily reminder | | turn on → pick 20:00 → device saved (push itself not tested) |

### Bytenote

| Flow | Prod | Steps |
|---|---|---|
| Open the demo | ✓ | "Try the demo" → topics list |
| Read a topic | ✓ | open a topic → checklist and notes show; Telugu translation switch |
| Demo can't write | ✓ | mark an item done → refused message |
| Journal shows today | ✓ | journal → today's page; the diary cover for 2026 |
| Write a note | | new topic → add item → note → link it to the item |
| Upload a picture | | add a recipe with a photo → it shows after reload (local S3 bucket) |
| Vault set-up and unlock | | set up → add a login → lock → unlock with the password |
| Account export | | export → the file lists the topics made above |

### CareDeck, Lineage (signed out, until the code is here)

Landing page, pricing (CareDeck), sign-in page renders with its Google
button. No sign-in: Google blocks automated sign-ins.

### Onefold (local only)

The four approved site templates, the admin portal's main screens, the
Candy portal: each opens without errors. Data is the UI's sample data.

## Pages for screens, accessibility and speed

One list per product in `e2e/tests.config.ts`: `{ id, path, signedIn, mask }`.
`mask` lists the parts that change every day (dates, totals, "x min ago")
and are painted over before comparing.

| Product | Pages (production) |
|---|---|
| peyyala.com | home, work, a case study, about, contact, 404 |
| Xpensefy | landing, dashboard, expenses, add expense, events, one event, family, settings |
| Bytenote | landing, topics, one topic, a note, journal, kitchen, vault (locked) |
| CareDeck | landing, pricing, sign-in |
| Lineage | landing, sign-in |

## Devices and browsers

One table, from which `playwright.config.ts` builds its projects:

| Project | Browser | Device | Size | Nightly | Weekly (Sunday) |
|---|---|---|---|---|---|
| `chromium-desktop` | Chromium | Desktop | 1440×900 | ✓ | ✓ |
| `chromium-phone` | Chromium | Pixel 7 | 412×915 | ✓ | ✓ |
| `webkit-phone` | WebKit | iPhone 15 | 393×852 | ✓ | ✓ |
| `webkit-tablet` | WebKit | iPad Mini | 768×1024 | | ✓ |
| `firefox-desktop` | Firefox | Desktop | 1440×900 | | ✓ |
| `api` | none | | | hourly on shared-1 | |

Dark mode: the weekly run takes `chromium-desktop` screens a second time with
`colorScheme: "dark"`.

## Limits (starting values, all settings)

| What | Limit | Fails the run? |
|---|---|---|
| Screen differs | over 0.2% of pixels (after masks) | no: waits for review |
| Accessibility | a new **serious** or **critical** issue | yes |
| | minor, moderate | shown only |
| Speed (phone, Fast 4G, 4× slower CPU) | LCP 2.5 s · CLS 0.1 · blocking 200 ms · JS 300 KB | no: "Over budget" |
| Speed (desktop) | LCP 1.5 s · CLS 0.1 · blocking 100 ms | no |
| Flaky | passed on a retry in 3 of the last 10 runs | no: marked Flaky |
| Retries | 2 on GitHub Actions and shared-1, 0 locally | |
