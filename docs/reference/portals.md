# Portals: the public site and the admin

> **The old site.** Still what runs on peyyala.com, but not the code in this
> branch. Delete this page once the new portals are live.

peyyala.com has two portals in one Next.js app. Each has its own root layout,
look and audience.

| | Public site ("customer portal") | Admin portal |
|---|---|---|
| Who | Visitors: clients, recruiters, anyone | Only the site owner (`ADMIN_EMAIL`) |
| URL | `/`, `/work`, `/resume`, `/services`, `/contact` | `/admin/...` |
| Code | `src/app/(site)/`, `src/components/site/` | `src/app/admin/`, `src/components/admin/` |
| Sign-in | None | Google only |
| Reads | Database through `src/lib/content.ts` (cached) | Same, plus the Inbox (live) |
| Writes | Contact form only | Everything in the site's content |

How they connect: everything visitors see is edited in the admin. When the
admin saves, the public site updates straight away (cache tags are refreshed).
Messages visitors send land in the admin Inbox.

```
Admin screen                Public page(s) it changes
-----------------------     ------------------------------------------
Projects                →   Home (departure board), Work, case studies, Resume, Services ("Proof")
Profile & resume        →   Header, Home, Resume, Contact, footer, page titles
Services                →   Services
Appearance              →   Every public page (design + colours)
Inbox                   ←   Contact form
```

See also [database.md](database.md) and [apis.md](apis.md).

---

# Part 1: Public site

Layout (`src/app/(site)/layout.tsx`): header, page, footer on every page. The
browser-tab title and link previews use the profile's name and tagline, so
they change when the profile is edited. The theme colour comes from the chosen
palette.

## Shared parts

| Part | File | What it does |
|---|---|---|
| Header | `site-header.tsx`, `nav-links.ts` | Name/logo linking home, plus Work, Resume, Services, Contact. Highlights the current page. Collapses into a menu button on phones |
| Footer | `site-footer.tsx` | Contact links and the year (refreshed daily) |
| Footer call-to-action | `footer-cta.tsx` | "Get in touch" prompt above the footer. Hidden on `/contact` |
| Project screenshot | `project-shot.tsx` | A browser-window frame around a project's screenshot, or its first letter when there's no screenshot yet |
| Status badge | `status-badge.tsx` | Live / In progress / Archived label |
| Not-found page | `wrong-gate.tsx` | The 404 page ("wrong gate"), used by the site's and the app-wide not-found pages |
| Error page | `(site)/error.tsx` | Shown if a page fails to load |
| Link previews | `opengraph-image.tsx` | The image shown when the home page or a case study is shared on social media |
| Icons | `icon.tsx`, `apple-icon.tsx` | Browser tab and home-screen icons |

## Pages

### Home: `/`

`src/app/(site)/page.tsx`

- **Hero:** availability badge (e.g. "Open to work") and location, the big
  headline, a short intro with name, tagline and years of experience, and
  buttons to **View resume** and **Get in touch**.
- **Tech strip** (`marquee.tsx`): a scrolling line of technologies, edited in
  Admin → Profile → Skills.
- **Selected work** (`departure-board.tsx`): the projects styled as an airport
  departures board. Hovering a row on desktop previews the project. Each row
  links to its case study.
- **Experience:** years of experience in large type and the roles at the
  current company, with a link to the full resume.

### Work: `/work`

`src/app/(site)/work/page.tsx`

- Headline and stats: number of products, how many are live, "Solo".
- A card per project: number, status, screenshot, name, category, summary,
  stack tags and a **Case study →** link.

### Case study: `/work/[slug]`

`src/app/(site)/work/[slug]/page.tsx`. One page per project.

- Category, name, summary, and a **Visit** button to the live product.
- Large screenshot (links to the live site).
- Facts: role, status, website.
- **Metrics**, if any were entered.
- **Write-up sections:** The problem, Approach, Architecture, Outcome. Each
  appears only once it has text.
- **Stack** and **What I built** (highlights).
- **Previous / Next** project links, wrapping around.
- An unknown slug gives a real 404.

### Resume: `/resume`

`src/app/(site)/resume/page.tsx`

- **Download PDF** (the file uploaded in Admin → Profile) and **Print**
  (`print-button.tsx`). The page has its own print styles, so printing gives a
  clean resume.
- Name, title, tagline, location, email, LinkedIn, GitHub.
- Summary, Experience (companies and roles with bullet points), Projects (with
  role, stack and highlights), Technical skills (plus "Currently learning")
  and Education.

### Services: `/services`

`src/app/(site)/services/page.tsx`. For freelance clients.

- Headline about web apps, backends and first versions for small businesses
  and founders.
- **Service cards:** title, description and examples.
- **How I work:** numbered steps.
- **Proof:** the projects, linking to their case studies.
- **Pricing on request** box with a **Start a project →** button to Contact.

### Contact: `/contact`

`src/app/(site)/contact/page.tsx`, `contact-form.tsx`, `actions.ts`

- **Form:** topic (job / project / other), name, email, company (optional),
  message. Works even before JavaScript loads.
  - Wrong fields are highlighted and the cursor moves to the first one.
  - Spam protection: a hidden field that only bots fill in, plus rate limits
    (3 messages per 10 minutes and 10 per day per visitor, 30 per hour for the
    whole site).
  - On success the message is saved to the Inbox and the owner gets an email
    they can reply to directly.
- **Side panel:** availability, location, and direct links to Email, LinkedIn
  and GitHub.

## Designs and palettes

The public site can switch its whole look without changing content
(`src/content/themes.ts`). There are two designs, each with several colour
palettes:

- **Ink:** departure-board look, condensed Anton capitals, hollow lettering,
  pill buttons. Palettes include Ink, Volt, Cobalt, Bloom, Plum and Chalk.
- **Wave:** SaaS-style polish, Sora headlines, a slanted gradient wave,
  floating tiles. Palettes include Wave, Wave Night, Ember, Mint and Graphite.

Chosen in Admin → Appearance. Every visitor sees the same choice.

---

# Part 2: Admin portal

## Getting in

### Sign in: `/admin/login`

`src/app/admin/login/page.tsx`, `google-sign-in.tsx`

- One **Sign in with Google** button. Only the Google account in
  `ADMIN_EMAIL` is let in, and any other account gets an error message.
- **← Back to the site** link.

### How the admin is protected

1. `src/proxy.ts`: any `/admin` request without a session cookie goes to the
   login page.
2. The account menu checks the session on every admin page and sends anyone
   signed out to the login page.
3. Every save action checks again with `requireAdmin()`.

## Shared parts

| Part | File | What it does |
|---|---|---|
| Shell | `admin-shell.tsx` | Sidebar with Dashboard, Inbox, Appearance, Projects, Profile & resume, Services. On phones it becomes a menu that closes after you navigate |
| Account menu | `account-menu.tsx`, `sign-out-button.tsx` | The signed-in admin at the bottom of the sidebar, with **Sign out** |
| Light/dark toggle | `scheme-toggle.tsx` | Light, dark or system for the admin only. Remembered per browser. Doesn't affect the public site |
| Page header | `page-header.tsx` | Title, description and action buttons at the top of each screen |
| Form kit | `form.tsx`, `ui.tsx` | Text fields, lists, tags, toggles, upload buttons and sections. Each screen keeps its values together and saves them in one go. Errors appear beside the field. Sections are listed in an "On this page" menu |
| Unsaved-changes guard | `leave-guard.tsx` | With unsaved edits, leaving the screen asks for confirmation first (links, reloads and closing the tab) |
| Error page | `admin/(portal)/error.tsx`, `not-found.tsx` | Shown when an admin page fails or doesn't exist |

## Screens

### Dashboard: `/admin`

`src/app/admin/(portal)/page.tsx`

- **Buttons:** View site ↗, + New project.
- **Cards:** Inbox (unread count, highlighted when there are unread messages),
  Projects (count and how many are live), Services (count), Theme (current
  palette and design, with a colour swatch). Each links to its screen.
- **Availability:** open to work or not, the label, location, and a link to
  change it.
- **Site checklist:** things the site looks thin without, with a progress bar:
  a screenshot and a case study for each project, a resume PDF, at least one
  service. Unfinished items come first and link straight to the field that
  needs filling.
- **Projects list:** each project with its status, linking to its editor.

### Inbox: `/admin/inbox`

`src/app/admin/(portal)/inbox/page.tsx`, `components/admin/inbox.tsx`

- Contact-form messages, newest first (up to 200 shown, older ones stay in
  the database). Total and unread counts.
- Each message shows the topic, name, email, company, the message and the date
  in your own time zone.
- **Actions per message:** Reply (opens your email app with the address and
  subject filled in), Mark as read / Mark unread, Delete (asks "Delete for
  good?" first).
- **Mark all as read** when there are unread messages.

### Appearance: `/admin/appearance`

`src/app/admin/(portal)/appearance/page.tsx`, `appearance-picker.tsx`,
`theme-preview.tsx`

- Every design with its palettes. Each palette shows a miniature preview of
  the site's hero in its real fonts and colours.
- Pick one and save. The public site switches immediately for everyone.
- Works with the keyboard (arrow keys move between palettes).

### Projects: `/admin/projects`

`src/app/admin/(portal)/projects/page.tsx`, `project-list.tsx`

- All projects in site order, with **+ New project**.
- **Reorder** with the up/down arrows, then **Save order**. The order changes
  on the home board and the Work page.

### Project editor: `/admin/projects/new` and `/admin/projects/[slug]`

`project-form.tsx`

| Section | Fields |
|---|---|
| Basics | Name, slug (follows the name for new projects until edited by hand), category, summary, role, status |
| Links | Website URL and its label |
| Screenshot | Upload or replace the image (size is read from the file), alt text, remove |
| Stack & highlights | Technologies and "What I built" points |
| Case study | Metrics (label + value), The problem, Approach, Architecture, Outcome. All optional, and each appears on the site only once it has text |
| Danger zone | Delete the project (existing projects only) |

Saving a new project, or changing the slug, moves you to the project's new
address. Two projects can't share a slug.

### Profile & resume: `/admin/profile`

`src/app/admin/(portal)/profile/page.tsx`, `profile-form.tsx`

| Section | Fields |
|---|---|
| About you | First and last name, title, tagline, summary, location, years of experience |
| Availability | Open to work (toggle, shows the green badge on Home and Contact) and its label |
| Contact & links | Email, LinkedIn, GitHub |
| Resume PDF | Upload a new PDF. It replaces the download on the site straight away |
| Experience | Companies (name, location), each with one or more roles (title, start, end, bullet points), newest first |
| Skills | Skill groups (label + skills) for the resume, the "Currently learning" list and the home-page tech strip |
| Education | Degree and school |

The whole screen saves together: either everything is saved or nothing
changes.

### Services: `/admin/services`

`src/app/admin/(portal)/services/page.tsx`, `services-form.tsx`

| Section | Fields |
|---|---|
| Services | The cards on the Services page: title, description, examples |
| How I work | The numbered steps: title and text. Numbers follow the order |

---

## Page count

| Portal | Pages |
|---|---|
| Public site | 6: Home, Work, Case study (one per project), Resume, Services, Contact |
| Admin | 9: Login, Dashboard, Inbox, Appearance, Projects, New project, Project editor, Profile & resume, Services |

15 pages in total, one per `page.tsx` file.
