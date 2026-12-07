# Build order

Each phase works on its own and is worth having even if the next one waits.

## Phase 1: the design

- [ ] `37-admin-audit.html` in the Mail/Infra/Notebook frame ([02](02-design.md))
- [ ] Sample data for every product and every kind, two weeks of it
- [ ] Overview, Events (table, dropdowns, side panel, export), People, Server
- [ ] Settings: Retention, What to record, Severity and alerts, Privacy, Sources (preview bar, Save, Undo, locked rows)
- [ ] Links: Notebook ↔ Audit ("Write why in the Notebook", log entry → audit row); add Audit to the crumb in 35 and 36
- [ ] Your review

## Phase 2: the base, with the December move

Server events first: they're the ones with nothing today, and the move is
when deploys and backups start on shared-1.

- [ ] `audit_prod`, its tables, roles and trigger ([03](03-backend.md))
- [ ] Settings tables, their guards, and the seed of starting values
- [ ] `audit-event` helper; add it to `deploy.sh`, `c7-backups.sh`, the restore test, `env-set.sh`, `c4`/`c5`/`c6`, `c8-alerts.sh`
- [ ] `audit-auth` timer (SSH, sudo), boot and updates hooks
- [ ] Add `audit_prod` to backups and to the hosting plan's tables

## Phase 3: the screens and the collector

- [ ] Audit pages in the peyyala admin app, read-only, Google sign-in
- [ ] Collector job, `audit_source`, mapper table; reads `audit_event_rule` and privacy settings
- [ ] Settings pages save with preview, `audit.setting_changed` events and Undo
- [ ] Retention job reading `audit_retention`, with the 7-day wait
- [ ] Sources page shows health and turns sources on/off
- [ ] peyyala's own `audit_event` (admin sign-ins, Mail, Notebook, exports)

## Phase 4: the products

- [ ] Xpensefy: read `AdminActivity`; add the missing admin types; add customer and family events
- [ ] Bytenote: read `AdminActivity` and `CustomerLog`; add the missing types
- [ ] Onefold: build `audit_event` in the shared shape with its backend; point its two audit screens at it
- [ ] CareDeck and Lineage: get the code onto the laptop, then decide their events

## Phase 5: outside services

- [ ] AWS CloudTrail (read-only IAM user)
- [ ] GitHub, Vercel
- [ ] Cloudflare, UptimeRobot, healthchecks.io
- [ ] Alert emails following `audit_event_rule.email`

## Open questions

Decide these before Phase 2; Phase 1 can use the suggestions.

1. ~~Retention~~ **Decided 2026-12-07: configurable**, in a settings module, not fixed in code. The numbers in [00](00-overview.md#settings) become the starting values.
2. ~~Customer events~~ **Decided 2026-12-07: configurable** too (which customer events are recorded). The user wants *everything* configurable.
3. **Patient record views (CareDeck):** record every time a record is opened? It's the right thing for health data, and it's the biggest stream.
4. **Where it lives:** inside the peyyala admin app at `admin.peyyala.com/audit` (suggested), or its own app and subdomain? (Its settings: **decided 2026-12-07, inside the Audit app**, a Settings group.)
5. ~~Alerts by email~~ **Configurable** (Settings › Severity and alerts); starting value: critical events, at most once an hour.
8. **Products' own logs:** should each product's own log follow the same retention and "what to record" settings (the products would read them from the Audit app), or keep their own?
6. **CareDeck and Lineage:** where is their code, so their events can be confirmed?
7. **Who else can see it:** only you, or later a support person? If more people, it needs roles.
