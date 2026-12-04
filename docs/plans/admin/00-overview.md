# Admin portal: overview

Plan 3 of the rebuild. Written 2026-12-04, branch `f/joshua/new_portofolio`.
The design is `C:\Users\J\source\design\25-admin-clean.html` (approved look:
caniapply.ai's admin). This plan covers everything the admin needs, UI and
backend, so it is built once.

## What the admin is

Three modules:

| Module | What it does |
|---|---|
| **Dashboard** | Visitors (today, this week, this month, the last 30 days, where they came from), the site at a glance (status, template, availability, my status, email, version; each setting with "Change"), inbox counts by status and the latest messages, projects and services. Replaces the "Appearance" page in the folder plan. |
| **Inbox** | Every message to you in one place: the site's contact form **and** any email sent to `hello@peyyala.com`. You read, reply, send new emails, add notes and track each lead. |
| **Settings** | **Template**: preview and make one live. **Availability**: Available / Limited / Not available plus the wording shown at the top of the site. **Email address**: the address on `peyyala.com` (default `hello@`) and the name on your emails. |

The backend work (database, sign-in, saving, email code, go-live) is planned in
[../backend/00-overview.md](../backend/00-overview.md); its checklist is the one to tick.

Sign-in: Google, and only your account gets in (the sign-in and wrong-account
screens are in 25).

## Decisions

| # | Decision | Choice |
|---|---|---|
| 1 | Business address | `hello@peyyala.com`. Not `support@`: you're one person talking to future clients. |
| 2 | Receiving email | AWS SES receives all mail for `peyyala.com`, saves it to S3 and tells the app. Details in [01-inbox-email.md](01-inbox-email.md). |
| 3 | Sending email | AWS SES, from `hello@peyyala.com`. Bills through your AWS account (INR). |
| 4 | Contact form | The customer portal gets a small form: name, email, what they need, subject (optional), message. It lands in the Inbox as a conversation. Its replies go by email, and their answers come back to the same conversation. |
| 5 | Personal Gmail | Still needed: admin sign-in and every account (AWS, domain, GitHub). Client mail stops going there. |
| 6 | Safety net | Every received email stays in S3 even if the app is down, so nothing is lost. New mail sends a notification (decision 9). |
| 7 | Privacy | Store "City, Country", never the IP. Time zone, source and device only from the form. Private notes are only visible to you. |
| 8 | Spam | SES marks spam and viruses. Spam goes to a Spam folder; viruses are dropped. "Report spam" sends future mail from that address to Spam. |
| 9 | Alerts | A short "New message from X" email to your Gmail for each new conversation (not for each reply in an open thread). Push alerts can come later. |
| 10 | Attachments | Received files stay in S3 and download through a short-lived signed link. Sent files: up to 10 MB in total per email (SES limit is 40 MB; keep it small). |

## Settings rules

- Availability replaces the hard-coded `status` in `shared/content/site.ts`. Saving clears the site's cache, like the template switch.
- The email address replaces the hard-coded Gmail in `site.ts`. It can be **any** address, but what happens depends on the domain:
  - **On `peyyala.com`** (e.g. `hello@`): shown on the site, replies are sent from it, and mail to it arrives in the Inbox.
  - **Anywhere else** (e.g. a Gmail): shown on the site, and contact-form messages still arrive in the Inbox. Replies can't be sent *from* gmail.com through SES (Gmail's DMARC rejects it), so they go from the last `peyyala.com` address with `Reply-To: <that address>`. People's answers then land in that mailbox, not the Inbox, and mail sent straight to it stays there. Settings shows these effects before you save.
- So two values are stored: the **public address** (shown on the site, used as Reply-To) and the **sending address** (always on `peyyala.com`).
- Changing between `peyyala.com` addresses keeps the old one working: mail to it still arrives in the Inbox (SES receipt rule for both).
- All three are rows in one `settings` table (key, value, updated_at).

## What the Inbox UI has (design 25)

- **One conversation = one subject (an email thread).** A person can have any
  number; each shows as its own row. Rules in [01-inbox-email.md](01-inbox-email.md#threading-one-conversation-per-subject).

- Folders: All, Unread, Starred, Archived, Spam, as tabs above the list. The side menu has only Dashboard and Inbox, with no sub-items.
- List rows: name with message count, form or email icon, subject, last message, unread count.
- Thread: subject bar, form card for form messages, email bodies with
  attachments and collapsible quoted text, "by email" on replies that came by
  email, delivery status on your last reply (Delivered, or Not delivered with
  the reason).
- Composer: "From hello@ to them · Re: subject", attach files.
- New email: To, Subject, Message, attachments. Starts a new conversation.
- Spam banner with "Not spam"; links and images blocked in spam.
- Profile panel: copy email, what they need, status (New / Replied / In talks /
  Won / Closed), first message, came via, approx. location, their time, found
  you via, device, timeline, waiting on you, **all conversations with this
  person** (subject, how it came, date, status), files, private notes, actions
  (including "New email to <name>", which starts a new thread).
  Emails show fewer details than form messages (an email carries no location,
  device or source).

## Checklist

### Step 1: plan updates (before building)
- [x] `folder_structure`: replace Appearance with Dashboard + Inbox + Settings
      (the contact form and the mail code in `shared/server/` get added with steps 3 and 5)
- [x] `frontend/00-overview.md`: Step 7 builds the admin from 25

### Step 2: admin UI (frontend, mock data)
- [x] Shell: side menu, top bar, user menu, collapse, tablet and phone drawer
- [x] Sign-in and wrong-account pages
- [x] Dashboard: visitors (sample), site card, inbox card, projects, services
- [x] Settings: template cards with preview, availability, email address
- [x] Inbox: list, folders, search, thread, composer, new email, profile panel
- [x] Phone layout (list, then thread with a back button)
- [x] Screenshots compared with 25 at 1440px and 390px
- [ ] Visitor counting on the site (the dashboard shows sample numbers until then)

### Step 3: contact form on the site (both templates)
- [ ] Form in the "Say hi!" section: name, email, what you need, subject (optional), message
- [ ] Hidden: browser time zone, referrer / `utm_source`, page and template
- [ ] Spam guard: a hidden honeypot field and a rate limit per IP
- [ ] Thank-you state

### Step 4: database
- [ ] Tables in [02-data.md](02-data.md)

### Step 5: email (AWS)
- [ ] Everything in [01-inbox-email.md](01-inbox-email.md)

### Step 6: sign-in
- [ ] Google sign-in; only the admin email gets in

### Step 7: connect the UI
- [ ] Inbox reads and writes the database; replies and new emails send
- [ ] Settings save the template, availability and email address
- [ ] Alerts to Gmail

### Step 8: go live
- [ ] Change `peyyala.com`'s MX record to SES (mail starts arriving in the admin)
- [ ] Send a test from another address; reply; check it threads
- [ ] Check spam folder placement at Gmail and Outlook
