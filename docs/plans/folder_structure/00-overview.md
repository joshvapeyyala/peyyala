# Folder structure: overview

> **Replaced on 2026-12-20.** The two portals are now separate Next.js apps,
> each with its own `src/` (`app/`, `frontend/`, `backend/`). See "Where things are"
> in the [README](../../../README.md).

Plan 1 of the rebuild. Written 2026-12-03, branch `f/joshua/new_portofolio`.

## What we're building

peyyala.com is being rebuilt from scratch. All of the old `src/` was deleted;
only the deploy pipeline was kept.

- **Customer portal**: the portfolio that visitors see at `peyyala.com/`.
  One page with the same content in every template: hero, How I build,
  My apps, Experience, Work with me, Say hi.
- **Templates.** Two to start with, and more can be added later:
  - **Clay**: `C:\Users\J\source\design\22-clay.html`
  - **Clean**: `C:\Users\J\source\design\23-clean.html`
- **Admin portal**: `peyyala.com/admin`. Only you can sign in. Its first
  job is switching the customer portal's template; editing content can come
  later.

`src/` is split by portal, so the structure reads at a glance:

```
src/
├─ app/          Routes only: (customer)/ → peyyala.com/, (admin)/admin/ → peyyala.com/admin
├─ customer/     Customer portal code
├─ admin/        Admin portal code
└─ shared/       Used by both (template list, settings, database, sign-in)
```

`customer/` and `admin/` never import from each other; anything both need
lives in `shared/`.

All of the code follows `.claude/rules/01-dry-config-driven.md`:
- content is data, written once, and sections loop over it;
- templates are listed once, in `src/shared/templates.ts`, and everything
  else (the admin's options, validation, types) is derived from that list.

The plan has two other files:
- [01-folder-structure.md](01-folder-structure.md) explains each folder.
- [02-full-tree.md](02-full-tree.md) shows the whole tree in one view.

## Decisions in this plan

These are recommendations. Change any of them before the folders are created.

| # | Decision | Recommendation | Why |
|---|---|---|---|
| 0 | Split `src/` by portal | Four top-level folders: `app/` (routes, itself split into `(customer)` and `(admin)`), `customer/`, `admin/` and `shared/`. A lint rule blocks imports between `customer/` and `admin/`. | Anyone can see at a glance which code belongs to which portal, and neither portal loads the other's code. |
| 1 | What a template is | One folder in `src/customer/templates/<id>/`, holding its colours and fonts, its CSS, and its own version of any section that looks different. Every section it doesn't replace uses the shared version. | Both designs have the same sections in the same order (`hero`, `how`, `work`, `about`, `services`, `contact`). Most differences are styling; a few, like the hero picture, are different markup. |
| 2 | Adding a template | Add one entry to `src/shared/templates.ts`, a new folder, and one line in `src/customer/templates/registry.ts`. The build fails if any of the three is missing. | Templates can be added without touching the admin or the database. |
| 3 | Where content lives | In code first, in `src/shared/content/site.ts` (moved from `customer/` on 2026-12-04, when the admin dashboard started showing projects and services). It can move into the database later, if the admin should edit text. | The page ships sooner, and the data has one typed shape either way. |
| 4 | Where the chosen template is saved | A settings table in the database, with one value: the template id. | The admin needs somewhere to save the choice that survives deploys and restarts. |
| 5 | Admin sign-in | Google sign-in, limited to your account, as before. | The setup already exists in Google Cloud. |
| 6 | Names | "Template" everywhere in code and the UI (`template` in the database, `data-template` in the HTML). | One word for one idea. The old code used "design" and "palette". |
| 7 | Project pages (`/work/[slug]`) | Not now. The My apps cards link straight to the live apps. | Neither design has project pages. |

## Open questions for you

1. **The old live database.** Decision 4 brings back a database for the
   settings table. `peyyala_prod` on AWS still holds the old tables and
   their migration history. My recommendation:
   - save anything worth keeping first (unread Inbox messages, project text);
   - then empty that database, so the new tables start clean.

   This gets its own plan.
2. **Template preview.** Should the admin show a preview of each template
   before you switch, or is a list with a Switch button enough for now?

## Checklist

### Agree the plan
- [ ] Read this overview, [01-folder-structure.md](01-folder-structure.md) and [02-full-tree.md](02-full-tree.md)
- [ ] Confirm or change decisions 0–7
- [ ] Answer open questions 1 and 2

### Create the structure (empty files, no real content yet)
- [ ] Step 1: the top-level split, with `src/app/(customer)/`, `src/app/(admin)/admin/`, `src/customer/`, `src/admin/` and `src/shared/`
- [ ] Step 2: move the placeholder home page into `src/app/(customer)/`
- [ ] Step 3: the lint rule that stops `customer/` and `admin/` importing each other
- [ ] Step 4: the customer portal's inside, `customer/content/` and `customer/templates/` (`types.ts`, `registry.ts`, `shared/`, `clay/`, `clean/`)
- [ ] Step 5: the admin portal's inside, the routes (layout, sign-in, home, Appearance) and `admin/` (styles, menu, components)
- [ ] Step 6: the shared inside, `shared/templates.ts`, `shared/env.ts` and `shared/server/` (database, settings, sign-in)
- [ ] Step 7: `src/app/api/`, with `health` (exists) and `auth`
- [ ] The build, lint and type checks pass

### Tidy up
- [ ] Delete or rewrite `docs/reference/` (it describes the old app)
- [ ] Rewrite `README.md` and `.env.example` for the new app

### Next plans (one folder each in `docs/plans/`)
- [ ] Content data: every section's data, with its types
- [ ] Template system: the contract, the registry, and how the page picks one
- [ ] Clay template: port 22
- [ ] Clean template: port 23
- [ ] Database and settings: the fresh database and the settings table
- [ ] Admin portal: sign-in and Appearance
- [ ] Phones: the customer portal's templates on small screens
- [ ] Going live: replace the `db:migrate` stand-in with real migrations,
  put the migration steps back in `deploy.sh`, then merge and deploy
