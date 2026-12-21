# peyyala.com

> **December 2026:** this branch is being rebuilt as two separate apps: the
> customer portal (`src/customer`) and a new admin portal (`src/admin`, sign-in
> done, its apps next). "What it
> does" and "Built with" below still describe the old site, which is the one live.

The portfolio of **Joshva Peyyala**, a backend-focused full-stack developer.
It covers his projects with case studies, the services he offers and his
resume, plus a contact form. Everything on it is edited from a private admin,
so no code changes are needed to update content.

**Live site:** [peyyala.com](https://peyyala.com)

## What it does

**The public site**

- **Home, Work, Services, Resume, Contact.** Each project has its own case-study page.
- **Fast pages.** Pages are prerendered from the database and served from
  Next.js's cache. When the admin saves, only the affected pages are refreshed
  (tag-based revalidation), so edits show up immediately without a rebuild.
- **Link previews.** A generated preview image for the site and for each
  project, drawn in the current design, for sharing on LinkedIn and WhatsApp.
- **Printable resume.** The resume page prints cleanly, and the latest resume
  PDF can be downloaded.
- **A spam-resistant contact form.** Server-side validation and per-visitor
  and site-wide rate limits. Visitor addresses are stored only as keyed
  hashes. Messages are saved first and emailed second, so none are lost if
  email fails.

**The admin** (`/admin`)

- **Google sign-in** for a single allowed account.
- **Projects, profile and services.** Edit everything the site shows,
  including experience, skills and case studies, with unsaved-changes guards.
- **Uploads.** Project screenshots and the resume PDF. File types are checked
  from the file's bytes, not its name.
- **Appearance.** Switch the whole site between 2 designs (Ink, Wave) and 11
  colour palettes, with live previews.
- **Inbox** for contact messages.
- **Dashboard** with a site checklist (missing screenshots, case studies, resume).

## Built with

| Area      | Choice                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router, Cache Components, Server Actions), React 19, TypeScript |
| Styling   | Tailwind CSS 4, with designs and palettes as data (`src/content/themes.ts`)     |
| Database  | PostgreSQL 18 with Drizzle ORM and SQL migrations                              |
| Auth      | Better Auth with Google OAuth                                                  |
| Validation | Zod, shared by forms and server actions                                       |
| Files     | Amazon S3, one bucket per environment                                          |
| Email     | Brevo (HTTP API)                                                               |
| Hosting   | AWS Mumbai: EC2 (Caddy for HTTPS, PM2), RDS PostgreSQL over verified TLS        |
| Deploys   | Releases built on the server, health-checked, with automatic rollback          |

How it's deployed: [docs/deployment_october_2026](docs/deployment_october_2026/README.md).

## Running it locally

You need **Node 22**, **pnpm** (`corepack enable` sets it up) and **Docker**.

```bash
pnpm install
pnpm dev                     # the customer portal: http://localhost:3000

# the admin portal also needs its settings and the database
cp src/admin/.env.example src/admin/.env.local   # then fill it in, see below
pnpm db:up                   # Postgres 18 in Docker
pnpm db:migrate              # create the tables
pnpm db:seed                 # load the starting settings
pnpm dev:admin               # the admin portal: http://localhost:3100
```

In `src/admin/.env.local` (each setting is explained in its `.env.example`):

- `BETTER_AUTH_SECRET`: any long random string. The command to make one is there.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `ADMIN_EMAIL`, for the sign-in.
  The OAuth client needs `http://localhost:3100/api/auth/callback/google` as an
  authorised redirect URI.

## Commands

| Command                    | What it does                                                       |
| -------------------------- | ------------------------------------------------------------------ |
| `pnpm dev`                 | the customer portal's development server, on port 3000             |
| `pnpm dev:admin`           | the admin portal's development server, on port 3100                |
| `pnpm build`               | builds the customer portal                                         |
| `pnpm start`               | runs the customer portal's production build                        |
| `pnpm build:admin`, `pnpm start:admin` | the same two, for the admin portal                     |
| `pnpm lint`                | ESLint, with the rules on which folder may import which            |
| `pnpm typecheck`           | TypeScript, for every app                                          |
| `pnpm db:up`               | starts the local Postgres (Docker)                                 |
| `pnpm db:generate`         | writes a migration from changes to `src/shared/db/peyyala/schema/`    |
| `pnpm db:migrate`          | applies pending migrations, all or nothing                         |
| `pnpm db:migrate --pending` | prints how many migrations are pending                            |
| `pnpm db:seed`             | loads the starting settings; never overwrites a saved one          |
| `pnpm db:sample learn`     | fills one empty Notebook section with sample content (`learn`, then `work`), to try it on a laptop |
| `pnpm db:studio`           | Drizzle Studio, to browse the database                             |

Migrations must keep the previous release working, because they run before
the new code goes live. Add first, remove in a later deploy:
[05-migrations.md](docs/deployment_october_2026/05-migrations.md).

## Where things are

```
src/
  customer/          CUSTOMER PORTAL, peyyala.com: its own Next.js app
  admin/             ADMIN PORTAL, admin.peyyala.com: its own Next.js app
    src/app/         (in both) addresses only
    src/frontend/    (in both) what people see
    src/backend/     (in both) what runs on the server
  shared/            the little both use, each folder its own package
    api/             the one response structure
    db/              tables, migrations and the db scripts
    lists/           plain lists: templates, choices, site settings
scripts/deploy.sh    deploy and rollback, run on the server
ecosystem.config.cjs PM2 config for the server
docs/                deployment notes
```
