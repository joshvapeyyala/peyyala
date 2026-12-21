# Build order

Each phase works on its own and is worth having even if the next one waits.

## Phase 1: the design

- [x] `39-admin-apis.html` in the Mail/Infra/Notebook/Audit frame ([02](02-design.md))
- [x] Sample data: the real endpoint lists of Bytenote, Xpensefy and peyyala; sample CareDeck and Lineage
- [x] Overview, Endpoints, one endpoint, Outside APIs, one service, Keys and secrets, Unknown paths
- [x] Settings: Slow and failing, Alerts and keeping, Sources
- [x] APIs added to the launcher (38)
- [ ] Your review

## Phase 2: the list

Worth having alone: one page listing every endpoint with its access and limits.

- [ ] `access` field in `RouteDefinition` and the registry test, in Xpensefy and Bytenote
- [ ] Export the rate-limit rules; `scripts/api-manifest.ts`; call it from `deploy.sh`
- [ ] peyyala: adopt the registry for its routes (auth, email, files, visit, health)
- [ ] `apis_prod` with `api_product`, `api_endpoint`; `POST /api/apis/manifest`
- [ ] Endpoints page and one endpoint (no numbers yet), Ctrl K search

## Phase 3: calls and times (with the December move)

- [ ] Collector timer reading Caddy logs; `api_minute`, `api_hour`, `api_unknown_day`, `api_error_sample`
- [ ] Charts, health, Overview, Unknown paths
- [ ] Settings: Slow and failing, with preview; Alerts and keeping
- [ ] "Needs you" for the launcher; `apis.alert` Audit events

## Phase 4: outside APIs and keys

- [ ] `instrumentation.ts` with the host table, in each product; `apis-call` for scripts
- [ ] `api_service`, `api_outbound_minute`; Outside APIs pages
- [ ] Daily key check (Cloudflare, GitHub, AWS); Keys and secrets page; hand-entered dates for the rest

## Phase 5: the other products

- [ ] CareDeck and Lineage: get the code onto the laptop, add the registry if they don't have one
- [ ] Onefold: build its backend on the registry from the start

## Open questions

Phase 1 uses the suggestions.

1. **Where it lives:** `admin.peyyala.com/apis`, inside the admin app like Audit (suggested)?
2. **Products on Vercel** (Xpensefy, Bytenote, Lineage): wait until they move to
   shared-1 for traffic numbers (suggested: no product changes), or add a small
   reporter now that sends each minute's numbers from Vercel?
3. **Thresholds:** start with slow = p95 over 800 ms and failing = 5xx over 2%
   (with 20+ calls)? Export endpoints get 3 s.
4. **Server actions** (peyyala admin, the contact form): list them by name only
   (suggested), or time them too (needs a wrapper in each action)?
5. **"Try it" button:** call an endpoint from the app with your own session, like
   a small Postman? Not suggested: it's read-only today, and it would need
   care with writes.
6. **Who else can see it:** only you, like Audit?
