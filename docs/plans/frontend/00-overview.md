# Frontend: overview

Plan 2 of the rebuild. Written 2026-12-03, branch `f/joshua/new_portofolio`.
The folders follow [../folder_structure/02-full-tree.md](../folder_structure/02-full-tree.md).

## Goal

Build the UI of both portals as real Next.js code:
- the **customer portal** in both templates, Clay (design 22) and Clean
  (design 23);
- the **admin portal**'s screens.

Backend work (database, sign-in, saving) comes later. Until then:

| Needs the backend later | What the frontend does for now |
|---|---|
| The saved live template | `shared/server/settings.ts` returns the `SITE_TEMPLATE` env value, or `clay` if it isn't set. The database replaces this later and no page changes. |
| Trying another template | On the laptop, `?template=clean` previews a template without saving anything. |
| Admin sign-in | The sign-in page is built; its Google button goes straight to the dashboard until sign-in exists. |
| Saving in the admin | Every admin screen works on sample data in the browser (`admin/state/admin-store.tsx`); nothing is saved. |

## Decisions

| # | Decision | Recommendation |
|---|---|---|
| 1 | Styles | Plain CSS ported from 22 and 23, almost unchanged. Each template's file is scoped to `[data-template="<id>"]`. No Tailwind. |
| 2 | Fonts | `next/font/google`, self-hosted at build time. Clay uses Fredoka and Nunito; Clean uses Poppins and Inter. Each template loads only its own. |
| 3 | Content | Copied exactly from the designs into `shared/content/site.ts` (first in `customer/content/`, moved when the admin started reading it). Where the two designs differ only in an emoji (section labels, the header button), the data keeps the emoji in its own field, so Clay shows it and Clean hides it. |
| 4 | Markup | One shared version of each section, with class names that both templates style. A template gets its own version only where the markup really differs: both heroes, and possibly the How I build stage. |
| 5 | Scripts | Written once as small client components: fade-in on scroll, the How I build scroll story, copy email, and Clean's tap-to-open layer stack. Colours (for example the confetti) come from CSS variables, so the scripts don't change between templates. |
| 6 | Checking | After each template, screenshot it at 1440px next to its design file and compare. |
| 7 | Phones | Its own step at the end, for both templates. The designs were made for desktop. |

## Checklist

### Step 1: skeleton
- [x] Split `src/` into `app/(customer)`, `app/(admin)/admin`, `customer/`, `admin/` and `shared/`
- [x] `shared/templates.ts`: the list of templates (clay, clean)
- [x] `shared/server/settings.ts`: `getActiveTemplate()` (env value, or clay)
- [x] Lint rule: `customer/` and `admin/` can't import each other
- [x] Build, lint and type checks pass

### Step 2: content
- [x] `customer/content/types.ts`: the shape of every section's data
- [x] `customer/content/site.ts`: all the copy from 22 and 23

### Step 3: shared sections, parts and scripts
- [x] Sections: header, how, work, about, services, contact, footer
- [x] Parts: app card, service card, skill row, timeline item, flow step
- [x] Scripts: reveal, how-story, copy email

### Step 4: Clay template
- [x] `clay/tokens.css`, `clay/clay.css`, fonts
- [x] Clay hero (the clay blocks)
- [x] Screenshot compared with 22

### Step 5: Clean template
- [x] `clean/tokens.css`, `clean/clean.css`, fonts
- [x] Clean hero (the 3D layer stack)
- [x] Screenshot compared with 23

### Step 6: switching templates
- [x] `?template=` preview on the laptop (`src/proxy.ts`, dev only)
- [x] `SITE_TEMPLATE` picks the live template in a production build (both templates prerendered under `app/(customer)/[template]`)

### Step 7: admin portal screens (from design 25)
- [x] Admin layout and styles (`admin/admin.css`, ported from 25)
- [x] Sign-in and wrong-account (`/admin/login`, `?error=denied`); the Google button goes straight in until sign-in exists
- [x] Shell: side menu (`admin/nav.ts`), collapse, tablet icons, phone drawer, profile menu with quick availability
- [x] Dashboard: visitors (sample numbers), site, inbox, projects, services
- [x] Inbox: folders, search, thread, reply, attachments, new email, profile panel, notes, archive/spam/delete with undo
- [x] Settings: availability, email address, templates with thumbnails, preview (`/<id>?preview`) and Make live
- [x] Checked against 25 at 1440px, 900px and 390px

### Step 8: phones
- [x] Both templates at 390px and 768px (How I build becomes a plain list below 900px)
- [x] The admin portal at 390px (built with step 7)

### Step 9: Volt template (added 2026-12-05)
A third template, modelled on a friend's Behance portfolio: lime on black,
diagonal cuts between sections, heavy italic headings and a squared label font.
- [x] Design: `C:\Users\J\source\design\26-volt.html` (23's content; the loud version was picked over a calmer, mostly black one)
- [x] `volt/tokens.css`, `volt/volt.css`, fonts (Poppins, Chakra Petch, Inter)
- [x] Two surfaces share the token names: black (the page) and lime (How I build, the app slides, Experience, the start card), so one stylesheet styles both
- [x] Volt hero (lime wedge and the 3D layer stack); the stack moved to `shared/parts/iso-stack.tsx`, as Clean uses it too
- [x] Checked at 1440px, 768px and 390px against 26
