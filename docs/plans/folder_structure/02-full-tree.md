# Folder structure: the whole tree

Everything in one view. For the reasons behind each folder, see
[01-folder-structure.md](01-folder-structure.md); for decisions and the
checklist, see [00-overview.md](00-overview.md).

Labels: **[C]** customer portal · **[A]** admin portal · **[S]** shared by both ·
**(exists)** already in the repo today.

```
peyyala/
│
├─ .claude/
│  └─ rules/
│     └─ 01-dry-config-driven.md                     (exists) The DRY rule all code follows
│
├─ .github/
│  └─ workflows/
│     └─ deploy.yml                                  (exists) Push to main → checks → deploy to peyyala.com
│
├─ docs/
│  ├─ deployment_october_2026/                        (exists) How the AWS server and deploys were set up
│  ├─ plans/
│  │  └─ folder_structure/
│  │     ├─ 00-overview.md                           Decisions and checklist
│  │     ├─ 01-folder-structure.md                   Each folder explained
│  │     └─ 02-full-tree.md                          This file
│  └─ reference/                                     (exists) Describes the OLD app: delete or rewrite
│
├─ public/                                           Files served as they are
│  └─ work/                                          (exists) Project screenshots
│     ├─ caredeck.png
│     ├─ lineage.png
│     └─ xpensefy.png
│
├─ scripts/
│  ├─ deploy.sh                                      (exists) Runs on the server: build, switch, health check
│  └─ server/                                        (exists) One-time server setup scripts (c1–c7, env-set, f1)
│
├─ src/
│  │
│  ├─ app/                                           ROUTES ONLY (thin files that hand over to the folders below)
│  │  │
│  │  ├─ (customer)/                            [C]  → peyyala.com/
│  │  │  ├─ layout.tsx                          [C]  Root layout: <html data-template="…">, the template's CSS and fonts
│  │  │  ├─ page.tsx                            [C]  The one page: the active template's sections, in order
│  │  │  ├─ not-found.tsx                       [C]  404 inside the customer portal
│  │  │  ├─ error.tsx                           [C]  "Something went wrong" inside the customer portal
│  │  │  └─ opengraph-image.tsx                 [C]  Link-preview image
│  │  │
│  │  ├─ (admin)/                               [A]
│  │  │  └─ admin/                              [A]  → peyyala.com/admin
│  │  │     ├─ layout.tsx                       [A]  Root layout: admin styles, noindex
│  │  │     ├─ login/
│  │  │     │  └─ page.tsx                      [A]  Google sign-in (open without signing in)
│  │  │     └─ (portal)/                        [A]  Everything below needs a signed-in admin
│  │  │        ├─ layout.tsx                    [A]  Checks the session; loads settings; shell with the side menu
│  │  │        ├─ page.tsx                      [A]  Dashboard (/admin)
│  │  │        ├─ inbox/page.tsx                [A]  Inbox
│  │  │        └─ settings/page.tsx             [A]  Settings: availability, email address, template
│  │  │
│  │  ├─ api/                                   [S]
│  │  │  ├─ health/
│  │  │  │  └─ route.ts                         [S]  (exists) "ok" + commit, for deploy.sh
│  │  │  └─ auth/
│  │  │     └─ [...all]/
│  │  │        └─ route.ts                      [S]  Sign-in endpoints
│  │  │
│  │  ├─ global-not-found.tsx                   [S]  Any URL no route matches
│  │  ├─ global-error.tsx                       [S]  Last-resort error page
│  │  └─ icon.tsx                               [S]  Browser tab icon
│  │
│  ├─ customer/                                 [C]  CUSTOMER PORTAL CODE
│  │  │
│  │  └─ templates/                             [C]  HOW the site looks
│  │     ├─ types.ts                            [C]  The template contract
│  │     ├─ registry.ts                         [C]  Template id → its code (every id in shared/templates.ts)
│  │     │
│  │     ├─ shared/                             [C]  Used by every template unless it brings its own
│  │     │  ├─ sections/                        [C]  One file per section, in page order:
│  │     │  │  ├─ header.tsx
│  │     │  │  ├─ hero.tsx
│  │     │  │  ├─ how.tsx                            How I build
│  │     │  │  ├─ work.tsx                           My apps
│  │     │  │  ├─ about.tsx                          Experience
│  │     │  │  ├─ services.tsx                       Work with me
│  │     │  │  ├─ contact.tsx                        Say hi
│  │     │  │  └─ footer.tsx
│  │     │  ├─ parts/                           [C]  Repeated pieces, each written once:
│  │     │  │  ├─ app-card.tsx
│  │     │  │  ├─ service-card.tsx
│  │     │  │  ├─ skill-row.tsx
│  │     │  │  ├─ timeline-item.tsx
│  │     │  │  └─ flow-step.tsx
│  │     │  └─ behaviour/                       [C]  Client scripts:
│  │     │     ├─ reveal.tsx                         Fade-in on scroll
│  │     │     ├─ how-story.tsx                      How I build scroll story
│  │     │     └─ copy-email.tsx                     Copy-email button
│  │     │
│  │     ├─ clay/                               [C]  Template "clay" (design 22)
│  │     │  ├─ index.ts                         [C]  Its sections (only the ones it draws differently)
│  │     │  ├─ tokens.css                       [C]  Colours, fonts, radii
│  │     │  ├─ clay.css                         [C]  Styles, scoped to [data-template="clay"]
│  │     │  └─ sections/
│  │     │     └─ hero.tsx                      [C]  Hero with the clay blocks
│  │     │
│  │     └─ clean/                              [C]  Template "clean" (design 23)
│  │        ├─ index.ts                         [C]  Its sections (only the ones it draws differently)
│  │        ├─ tokens.css                       [C]  Colours, fonts, radii
│  │        ├─ clean.css                        [C]  Styles, scoped to [data-template="clean"]
│  │        └─ sections/
│  │           └─ hero.tsx                      [C]  Hero with the 3D layer stack
│  │
│  ├─ admin/                                    [A]  ADMIN PORTAL CODE (design 25)
│  │  ├─ admin.css                              [A]  Admin styles, ported from 25
│  │  ├─ fonts.ts                               [A]  Inter
│  │  ├─ nav.ts                                 [A]  The admin menu links (one array)
│  │  ├─ options.ts                             [A]  Choice lists: availability, statuses, topics, folders
│  │  ├─ types.ts                               [A]  Conversation, message, settings shapes
│  │  ├─ state/admin-store.tsx                  [A]  Settings + conversations and their actions (sample
│  │  │                                              data now; each action becomes a server action)
│  │  ├─ mock/                                  [A]  Sample conversations, visits, account (go with the database)
│  │  ├─ components/                            [A]  Shell (side menu, profile menu), icons, toast, confirm
│  │  ├─ login/                                 [A]  Sign-in and wrong-account
│  │  ├─ dashboard/                             [A]  Visitors, site, inbox, projects, services
│  │  ├─ inbox/                                 [A]  List, thread, profile panel, new email
│  │  └─ settings/                              [A]  Availability, email address, templates with preview
│  │
│  └─ shared/                                   [S]  USED BY BOTH PORTALS
│     ├─ content/                               [S]  WHAT the site says (same in every template). Shared
│     │  ├─ types.ts                            [S]  because the admin dashboard shows projects, services
│     │  └─ site.ts                             [S]  and the current job too
│     ├─ templates.ts                           [S]  THE list of templates: id, label, description, preview
│     ├─ choices.ts                             [S]  Shared choice lists: availability, statuses, topics, folders…
│     ├─ env.ts                                 [S]  One typed object for all environment settings
│     └─ server/                                [S]  Server only (never sent to the browser)
│        ├─ db/
│        │  ├─ client.ts                        [S]  Database connection
│        │  ├─ schema.ts                        [S]  Every table (docs/plans/backend/01-database.md)
│        │  ├─ migrate.ts                       [S]  Applies migrations
│        │  ├─ seed.ts                          [S]  Default settings rows
│        │  ├─ script.ts                        [S]  Shared runner for the db scripts
│        │  └─ migrations/                      [S]  Generated migration files
│        ├─ settings.ts                         [S]  getActiveTemplate() / setActiveTemplate()
│        └─ auth.ts                             [S]  Google sign-in, admin email check
│
├─ .env.example                                      (exists) Rewrite for the new app
├─ .env.local                                        (exists) Your laptop's settings, never committed
├─ AGENTS.md                                         (exists) Written by Next.js
├─ docker-compose.yml                                Local database (comes back with the database plan)
├─ drizzle.config.ts                                 Migration tool settings (comes back with the database plan)
├─ ecosystem.config.cjs                              (exists) How PM2 runs the site on the server
├─ eslint.config.mjs                                 (exists) Gets the rule: customer/ and admin/ can't import each other
├─ next.config.ts                                    (exists)
├─ package.json                                      (exists)
├─ pnpm-lock.yaml                                    (exists)
├─ pnpm-workspace.yaml                               (exists)
├─ README.md                                         (exists) Rewrite for the new app
└─ tsconfig.json                                     (exists)
```

## Who may use what

| Folder | Can import from | Must never import from |
|---|---|---|
| `src/customer/` | `src/shared/` | `src/admin/` |
| `src/admin/` | `src/shared/` | `src/customer/` |
| `src/shared/` | nothing above it | `src/customer/`, `src/admin/` |
| `src/app/(customer)/` | `src/customer/`, `src/shared/` | `src/admin/` |
| `src/app/(admin)/` | `src/admin/`, `src/shared/` | `src/customer/` |
