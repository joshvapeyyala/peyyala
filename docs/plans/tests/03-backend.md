# The backend

Five parts: the **test kit** (shared code in every repo), the **runners**
(GitHub Actions, shared-1, the laptop), the **reporter** (sends results),
the **store** (`tests_prod` + S3) and the **app** (pages in the peyyala admin).

## 1. The test kit

The same code would otherwise be copied into five repos, so it's one small
package, `@peyyala/testkit`, in its own repo (`repos/testkit`), installed in
each product as a GitHub dependency (`"@peyyala/testkit": "github:…#v1"`).

| Part | What it does |
|---|---|
| `defineTests(config)` | Builds `playwright.config.ts` from the product's `e2e/tests.config.ts`: projects from the device table, `baseURL` from the environment, `webServer` for local, reporter, retries, `trace: "retain-on-failure"` |
| `apiChecks(allRoutes)` | Turns the route registry into the generated checks of [01](01-tests.md#generated-api-checks): one rule table, one loop, one `test()` per endpoint × check |
| `badInputs(schema)` | From a zod schema (`z.toJSONSchema()`): one request per missing required field and per wrong type or limit |
| `signIn` setup project | Demo (`POST /api/demo`) or dev login once per run, saved as `storageState`; every test reuses it (one sign-in per run, under the 10-an-hour demo limit) |
| `screens(pages)` | One test per page × project: go, wait for fonts and network quiet, paint masks, `toHaveScreenshot()` |
| `a11y(pages)` | `@axe-core/playwright`, tags `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`; results attached to the test |
| `speed(pages)` | Chromium only: CDP network (Fast 4G) and CPU (4×) throttling on phone; three loads, the median of LCP, CLS, Total Blocking Time and JS bytes from `PerformanceObserver` and the response sizes |
| Production guard | See below |
| Reporter | See part 3 |

Each product only writes **data**, `e2e/tests.config.ts`:

```ts
export default {
  product: "xpensefy",
  targets: {
    production: { url: "https://xpensefy.peyyala.com", signIn: "demo" },
    local:      { url: "http://localhost:3000", signIn: "dev", start: "npm run dev" },
  },
  pages: [
    { id: "dashboard", path: "/dashboard", signedIn: true, mask: ["[data-test=today]", ".total"] },
    { id: "expenses",  path: "/expenses",  signedIn: true, mask: ["time"] },
    // …
  ],
  routes: () => import("../src/server/routes").then(m => m.allRoutes),
} satisfies TestsConfig;
```

…and its hand-written `e2e/api/*.spec.ts` and `e2e/flows/*.spec.ts`.

### Production guard

When `TESTS_ENV=production`, the kit wraps `page` and `request`:
- Every request carries `X-Peyyala-Test: <run id>` and the user agent
  `peyyala-tests/1`.
- A non-GET request is **blocked** (the test fails with "write blocked on
  production") unless the test is a generated check that expects a refusal,
  or a flow tagged `@prod` that declares `expect: "refused"` for that step.
- Untagged flows and the rate-limit checks are skipped.
- Forms named in the config's `neverSubmit` (contact, invite, sign-up) can't
  be submitted.

## 2. The runners

| Runner | Runs | When | Why there |
|---|---|---|---|
| **GitHub Actions** (`.github/workflows/tests.yml` in each repo, `ubuntu-latest`, image `mcr.microsoft.com/playwright`) | Flows, screens, accessibility, speed | Nightly 02:00 IST, weekly Sunday 03:00, Run now (`workflow_dispatch`) | Browsers need 1–2 GB; one fixed machine type keeps screenshots comparable |
| **shared-1** (`tests-api.timer`, user `tests`) | API checks only (`--project=api`) | Hourly, and after each deploy (`deploy.sh` calls it) | No browser, ~150 MB for under a minute; close to the apps |
| **Laptop** | Anything, against localhost | `npm run e2e` | Writes are allowed; sends results if `TESTS_REPORT=1` |

"Run now" in the app calls GitHub's
`POST /repos/{owner}/{repo}/actions/workflows/tests.yml/dispatches` with
inputs `env`, `suite`, `projects`, using a fine-grained token with
**Actions: write** on the product repos (`TESTS_GITHUB_TOKEN`). API-only runs
go to a queue table that the shared-1 timer reads every minute.

### Minutes

Private repos get 2,000 Linux minutes a month on GitHub Free; no card needed.

| Runs | Each | A month |
|---|---|---|
| Nightly, 3 projects, all deployed products | ~15 min | ~450 |
| Weekly, 5 projects + dark screens | ~50 min | ~215 |
| After deploy, flows on Chromium desktop | ~4 min × ~25 | ~100 |
| Run now | | ~50 |
| | | **~815** |

The app shows minutes used (GitHub's billing API) on Schedules.

## 3. The reporter

A Playwright reporter in the kit (`onBegin`, `onTestEnd`, `onEnd`):

1. `onBegin`: `POST /api/tests/runs` → run id (product, env, trigger,
   commit, projects, test count). The id is also the `X-Peyyala-Test` value.
2. `onTestEnd`: queues the result: test id, project, status, outcome
   (expected, unexpected, flaky, skipped), retry, duration, steps with times,
   the first error (500 characters, scrubbed), attachments (axe JSON, speed
   JSON, screenshots, diff, trace).
3. `onEnd`: uploads attachments to S3 with presigned links the app hands out,
   sends results in batches of 200, closes the run.

**Test ids** are stable: `product / file / title path / kind`, hashed. A
renamed test is a new test; the old one shows as **Gone** after 7 days.

Scrubbing: before upload, traces are opened and `cookie`, `set-cookie`,
`authorization` headers and `storageState` values are replaced with `***`.

## 4. Visual baselines

Baselines live in S3, `s3://joshua-tests-prod/baselines/<product>/<page>/<project>.png`,
with S3 versioning on (every earlier approval kept).

- `snapshotPathTemplate` points at `.baselines/{projectName}/{arg}{ext}`; a
  global setup syncs that folder from S3 before the run.
- A changed screen fails `toHaveScreenshot()`; the kit marks it **To
  review** instead of failed, uploads the new picture and the diff.
- **Approve** in the app copies the new picture over the baseline key (S3
  keeps the old version), writes `test_screen_review`, and sends an Audit
  event `tests.screen_approved`. The next run compares against it.
- **Reject** keeps the baseline and marks the result failed, with a note.
- A screen with no baseline yet is **New**: approve its first picture.

## 5. The store

`tests_prod` on shared-1. The app's pages read it; only the reporter's
endpoints write it.

| Table | One row per | Kept |
|---|---|---|
| `test_product` | product: id, name, repo, targets | – |
| `test_case` | test: id, product, kind, title, file, tags, endpoint ids, page id, first seen, gone at, quarantined until + why | while it exists, then 90 days |
| `test_run` | run: product, env, trigger, commit, suite, projects, started, ended, status, counts, minutes | 1 year |
| `test_result` | test × run × project: status, outcome, retry, ms, steps (json), error | 90 days |
| `test_artifact` | file: result, kind (trace, screenshot, diff, actual, axe, speed), S3 key, bytes | 30 days (S3 lifecycle) |
| `test_screen` | page × project: baseline version, approved by, at | – |
| `test_screen_review` | decision: result, approve/reject, note, by, at | – |
| `test_a11y` | issue × page × run: rule, impact, elements, sample selector, help link | 90 days |
| `test_a11y_accept` | accepted issue: rule, page, why, until | – |
| `test_speed` | page × project × run: LCP, CLS, TBT, JS KB, load | 1 year |
| `test_setting` | setting: scope, key, value, changed by/at | – |
| `test_queue` | asked run: product, suite, projects, by, at, picked at | 7 days |

Size: about 1,300 results a night, ~2 MB a month in Postgres; S3 pictures
and traces ~300 MB rolling (30 days), about ₹10 a month.

## Endpoints (in the peyyala admin app)

| Method | Path | Access | What |
|---|---|---|---|
| POST | `/api/tests/runs` | Product key (per product, `TESTS_REPORT_KEY`) | Open a run, get its id and upload links |
| POST | `/api/tests/runs/[id]/results` | Product key | A batch of results |
| PATCH | `/api/tests/runs/[id]` | Product key | Close the run |
| POST | `/api/tests/run-now` | Admin | Dispatch a workflow or queue API checks |
| PUT | `/api/tests/screens/[id]` | Admin | Approve or reject |
| PUT | `/api/tests/settings/[key]` | Admin | Change a setting |

These go in the peyyala registry, so the APIs app lists them and the Tests
app tests itself.

## Links to the other apps

| App | Link |
|---|---|
| **APIs** | Each generated check knows its endpoint; one endpoint's page in APIs shows "Tests: 4 checks, all passing". Test traffic (`X-Peyyala-Test`) is counted apart from people. The time check uses APIs' slow limit |
| **Audit** | `tests.screen_approved`, `tests.setting_changed`, `tests.run_now`, `tests.quarantined` |
| **Infra** | A failed production run after a deploy shows on the deploy |
| **Launcher** | "Needs you": failed production tests, screens to review, new serious accessibility issues |
| **Notebook** | "Write why" on a rejected screen or a quarantine |

## Hosting

The pages live at `admin.peyyala.com/tests`, behind the admin's Google
sign-in, like Audit and APIs. Playwright's trace viewer is a static site:
served at `/tests/trace` and opened with `?trace=<presigned S3 link>`, so
traces never go to `trace.playwright.dev`.
