# Build order

Each phase works on its own and is worth having even if the next one waits.

## Phase 1: the design

- [x] `40-admin-tests.html` in the Mail/Infra/Notebook/Audit/APIs frame ([02](02-design.md))
- [x] Sample data: the real endpoints of Xpensefy, Bytenote and peyyala; flows and pages from [01](01-tests.md)
- [x] Overview, Runs, one run, Tests, one test, Screens, one screen, Accessibility, Speed, Coverage
- [x] Settings: Schedules, Targets and accounts, Limits
- [x] Tests added to the launcher (38)
- [ ] Your review

## Phase 2: tests on the laptop

Worth having alone: `npm run e2e` in Xpensefy and Bytenote, with the HTML report.

- [ ] `repos/testkit`: `defineTests`, device table, sign-in setup, production guard
- [ ] `apiChecks(allRoutes)` and `badInputs(schema)`; the rule table
- [ ] Xpensefy: `e2e/tests.config.ts`, the flows of [01](01-tests.md#xpensefy), CI-free
- [ ] Bytenote: the same
- [ ] Fix what the first runs find (expect some 500s where a 400 belongs)

## Phase 3: production, every night

- [ ] `.github/workflows/tests.yml` per repo (nightly, weekly, `workflow_dispatch`)
- [ ] `screens`, `a11y`, `speed` in the kit; page lists per product
- [ ] S3 bucket `joshua-tests-prod` (versioning, 30-day lifecycle on `runs/`); IAM user `tests-runner`
- [ ] First baselines: run, look at each picture, approve
- [ ] peyyala, CareDeck, Lineage: public pages only

## Phase 4: the app

- [ ] `tests_prod` and the reporter endpoints; the reporter in the kit
- [ ] Overview, Runs, one run, Tests, one test (with history and quarantine)
- [ ] Screens with Approve / Reject; trace viewer at `/tests/trace`
- [ ] Accessibility, Speed, Coverage
- [ ] Settings: Schedules, Targets and accounts, Limits; Run now (GitHub dispatch + queue)
- [ ] API checks hourly on shared-1 (`tests-api.timer`) and after each deploy
- [ ] "Needs you" for the launcher; Audit events; the APIs link both ways

## Phase 5: the rest

- [ ] CareDeck and Lineage: code on the laptop, registry, generated checks, flows
- [ ] Onefold: local tests of the UI now; production once it's deployed
- [ ] peyyala admin flows (Mail, Audit, APIs, Tests) once the backend is live

## Open questions

Phase 1 uses the suggestions.

1. **Name and place:** "Tests" at `admin.peyyala.com/tests` (suggested), or "Playwright"?
2. **Browser runs on GitHub Actions** (suggested: ~815 of 2,000 free minutes,
   one machine type for screenshots), or on shared-1 at night (no minutes, but
   2 GB shared with every app and Postgres)? Are the product repos private?
3. **After each deploy:** run the API checks and Chromium flows on production
   after every deploy (suggested), or only nightly?
4. **Xpensefy's demo** never resets. Add a nightly reset like Bytenote's
   (`/api/cron/demo`), so its write-refusal checks can run on production too?
5. **Visual baselines in S3** with Approve in the app (suggested), or in each
   repo (Playwright's default; approving means a commit)?
6. **A failing production test**: email at most hourly (suggested), or the
   launcher only?
7. **Answer shapes:** add a `response` schema to `RouteDefinition` so answers
   can be checked by generated tests too? Not suggested yet: it's a change in
   every route.
8. **Who else can see it:** only you, like Audit and APIs?
