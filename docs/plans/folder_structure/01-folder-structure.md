# Folder structure: customer portal and admin portal

See [00-overview.md](00-overview.md) for the decisions behind this plan and
its checklist.

## At a glance

```
src/
├─ app/          Routes only (Next.js needs them here), split the same way:
│  ├─ (customer)/      → peyyala.com/
│  └─ (admin)/admin/   → peyyala.com/admin
│
├─ customer/     CUSTOMER PORTAL: the portfolio visitors see
├─ admin/        ADMIN PORTAL: where you manage the site
└─ shared/       Used by both portals
```

| | Customer portal | Admin portal |
|---|---|---|
| What it is | The portfolio that visitors see | Where you manage the site |
| Address | `peyyala.com/` | `peyyala.com/admin` |
| Who can open it | Everyone | Only you (Google sign-in) |
| Routes | `src/app/(customer)/` | `src/app/(admin)/admin/` |
| Code | `src/customer/` | `src/admin/` |

**The one rule:** `customer/` and `admin/` never import from each other.
Anything both need goes in `shared/`. A lint rule enforces this, so a wrong
import fails the checks.

Why routes sit apart from their code: Next.js only looks for pages in
`src/app/`. So `app/` holds thin route files that hand over straight away to
`customer/` or `admin/`, where the real code lives. Inside `app/` the two
portals are split the same way, as `(customer)` and `(admin)`. The brackets
mean "group only": the name doesn't appear in the URL.

---

## Customer portal

```
src/
├─ proxy.ts                        Rewrites "/" to the live template's copy of the page
├─ app/(customer)/[template]/       Routes, prerendered once per template (/clay, /clean)
│  ├─ layout.tsx                    <html data-template="…">, the template's CSS and fonts
│  ├─ page.tsx                      The one page: the template's sections, in order
│  ├─ not-found.tsx
│  ├─ error.tsx
│  └─ opengraph-image.tsx           Link-preview image
│
└─ customer/                        Code
   └─ templates/                    HOW the site looks
      ├─ types.ts                   The template contract
      ├─ registry.ts                Template id → its code (must cover every id in shared/templates.ts)
      ├─ shared/                    Used by every template unless it brings its own
      │  ├─ sections/               header, hero, how, work, about, services, contact, footer
      │  ├─ parts/                  Repeated pieces: service card, app card, skill row, timeline item…
      │  └─ behaviour/              Client scripts: reveal on scroll, How I build scroll story, copy email
      ├─ clay/                      From design 22
      │  ├─ index.ts                Its sections (only the ones it draws differently)
      │  ├─ tokens.css              Colours, fonts, radii: [data-template="clay"] { --… }
      │  ├─ clay.css                Styles, every rule scoped to [data-template="clay"]
      │  └─ sections/               e.g. the hero with the clay blocks
      └─ clean/                     From design 23, same layout as clay/
         ├─ index.ts
         ├─ tokens.css
         ├─ clean.css
         └─ sections/               e.g. the hero with the 3D layer stack
```

**How a visit works:**
1. `proxy.ts` asks `shared/server/settings.ts` for the live template id and
   rewrites `/` to `/clay` (or another id). The address bar still says `/`.
2. Both copies are prerendered at build time, so switching the live template
   needs no rebuild.
3. `layout.tsx` reads the id from the `[template]` segment
   (`customer/templates/current.ts`), sets `data-template="clay"` on `<html>`
   and loads that template's CSS and fonts.
4. `page.tsx` renders the template's sections in order and passes each one
   its part of `shared/content/site.ts`.

A layout can't read `?query` values, which is why the id travels in the
path. Typing `/clay` or `/clean` directly redirects to `/`.

While developing, `?template=clean` previews another template without
changing the saved setting. `proxy.ts` honours it only under `next dev`,
never on the live site.

**Content** (`shared/content/site.ts`) holds every piece of text and every list as
plain data, and each item has a stable `id`. All templates read the same
data, so the wording can't drift between them. If the admin edits content
later, this data moves into the database with the same shape.

**Templates.** A template's code supplies its own version of only the
sections it draws differently. Every other section uses
`templates/shared/sections/`.

Styles:
- `tokens.css` holds the template's colours, fonts and radii as CSS
  variables.
- `<id>.css` holds everything else.
- Every rule is scoped to `[data-template="<id>"]`, so two templates never
  clash.

The client scripts in `templates/shared/behaviour/` are written once and take
their colours from the template's CSS variables.

**Adding a template later:**
1. Add it to the list in `shared/templates.ts`.
2. Copy `customer/templates/clean/` to a new folder named after its id, and
   change the styles. Add a section only where the markup has to differ.
3. Add it to `customer/templates/registry.ts`. The build fails until you do.

---

## Admin portal

```
src/
├─ app/(admin)/admin/               Routes
│  ├─ layout.tsx                    Admin styles and font, noindex
│  ├─ login/page.tsx                Google sign-in (the only page open without signing in)
│  └─ (portal)/                     Pages that need a signed-in admin
│     ├─ layout.tsx                 Checks the session; loads settings; shell with the side menu
│     ├─ page.tsx                   Dashboard
│     ├─ inbox/page.tsx             Inbox
│     └─ settings/page.tsx          Settings: availability, email address, template
│
└─ admin/                           Code (from design 25)
   ├─ admin.css                     Admin styles
   ├─ nav.ts                        The admin menu links (one array)
   ├─ options.ts                    Choice lists: availability, statuses, topics, folders
   ├─ state/admin-store.tsx         Settings, conversations and the actions on them
   ├─ mock/                         Sample data until the database exists
   ├─ components/                   Shell, side menu, profile menu, icons, toast, confirm
   └─ dashboard/ inbox/ settings/ login/   One folder per screen
```

**Template** (in Settings) shows one card per template from
`shared/templates.ts`, so a new template appears there on its own. Its
thumbnail and Preview load `/<id>?preview`, which `proxy.ts` lets through
(marked noindex). Saving:
1. checks the id against the same list;
2. stores it with `shared/server/settings.ts`;
3. refreshes the customer portal.

The admin never loads any template code. It only knows the list. It does
read `shared/content/site.ts`, to show projects, services and the current
job on the dashboard.

**Sample data.** Until the database exists, every screen reads and changes
`admin/state/admin-store.tsx`, filled from `admin/mock/`. Each action there
(save availability, reply, archive…) becomes a server action later; the
screens keep calling the same names.

Later admin pages are new folders in `(portal)/`, each with its own
`page.tsx` and `actions.ts`, plus a line in `admin/nav.ts`.

---

## Shared

```
src/
├─ app/                             Files that belong to neither portal
│  ├─ api/
│  │  ├─ health/route.ts            Used by deploy.sh (exists)
│  │  └─ auth/[...all]/route.ts     Sign-in endpoints
│  ├─ global-not-found.tsx          Any URL no route matches (needed with two root layouts)
│  ├─ global-error.tsx
│  └─ icon.tsx
│
└─ shared/
   ├─ content/                      WHAT the site says: types.ts (its shape) and site.ts (all the copy)
   ├─ templates.ts                  THE list of templates: id, label, description, preview image
   ├─ env.ts                        One typed object for all environment settings
   └─ server/                       Server only (never sent to the browser)
      ├─ db/
      │  ├─ client.ts
      │  ├─ schema.ts               site_settings (template id), plus the sign-in tables
      │  ├─ migrate.ts
      │  └─ migrations/
      ├─ settings.ts                getActiveTemplate() for the customer portal, setActiveTemplate() for the admin
      └─ auth.ts                    Google sign-in, admin email check
```

**The template list** (`shared/templates.ts`) is the single source both
portals rely on:

```ts
export const templates = [
  { id: "clay",  label: "Clay",  description: "Soft clay shapes, pastel colours" },
  { id: "clean", label: "Clean", description: "White, one blue accent, hairline cards" },
] as const;
export type TemplateId = (typeof templates)[number]["id"];  // "clay" | "clean"
export const defaultTemplate: TemplateId = "clay";
```

- The admin draws its cards and checks the save from it.
- The customer portal's `registry.ts` is typed `Record<TemplateId, Template>`,
  so every listed template must have code.

**Settings** (`env.ts`) reads and checks all environment values once. No
other code reads `process.env` directly.

**Server code** (`shared/server/`) holds the database, the saved template
and sign-in. `getActiveTemplate()` is cached, so the customer portal doesn't
query the database on every visit; saving in the admin clears that cache.

---

## What follows the DRY rule, and what doesn't

| Written once, driven by data | Kept as plain code on purpose |
|---|---|
| All copy and lists (`shared/content/site.ts`) | The hero pictures (clay blocks and 3D stack differ in markup, not just values) |
| The template list (`shared/templates.ts`), and through it the admin options, the save check and the types | The How I build scroll story's step-by-step logic |
| Repeated cards and rows (`customer/templates/shared/parts/`) | Anything that appears fewer than three times |
| Environment settings (`shared/env.ts`) | |
| Admin menu links (`admin/nav.ts`) | |

## Not in this plan

- **The database tables in detail.** The fresh `peyyala_prod` gets its own
  plan.
- **Each section's data fields.** That's the content data plan.
- **Phone layouts.** That's the phones plan.
