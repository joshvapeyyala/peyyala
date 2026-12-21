# Every event

The full list, product by product. Each event has an **action key**
(`area.verb`, lower case), a sentence shown in the app, and its kind:
**A** admin action, **C** customer account, **P** platform change,
**S** server event.

Status: **today** = already recorded by the product's code;
**add** = to add; **[check]** = the product's code isn't on this laptop
(CareDeck, Lineage), so the list is a proposal to confirm.

## What exists today

| Product | Table | Records | Missing |
|---|---|---|---|
| Xpensefy | `AdminActivity` | suspend, reactivate, category created, category updated (with `changes` as `[{ field, from, to }]`) | Every customer account event; family sharing; admin sign-ins |
| Bytenote | `AdminActivity` | suspend, reactivate, recovery approved, recovery declined, setting changed | Admin sign-ins; vault and account events beyond sign-in |
| Bytenote | `CustomerLog` | sign-in started, succeeded, failed (with Google's error code, an attempt id tying start to result, the browser) | Sign-out, sessions, deletion, export |
| Onefold | in-memory `history` (sample data, no backend yet) | Platform: 12 kinds. Organisation: 25 kinds. Scoped to organisation, group, church | A database table: the backend isn't built |
| peyyala.com | none | | Everything |
| CareDeck | [check] | | |
| Lineage | [check] | | |
| Server | none (only GitHub's run pages and `journalctl`) | | Everything |

## Every product with accounts

These apply to every product where people sign in (all except Onefold's
public site), so each product gets them once, with the same keys.

| Key | Sentence | Kind | Notes |
|---|---|---|---|
| `signin.started` | Started signing in with Google | C | Bytenote today; ties to the result by `attempt` |
| `signin.succeeded` | Signed in | C | Bytenote today |
| `signin.failed` | Sign-in failed: *reason* | C | Bytenote today; Google's code, e.g. `access_denied` |
| `signin.refused` | Sign-in refused: account suspended | C | outcome = refused |
| `signout` | Signed out | C | |
| `session.revoked` | Signed out another browser | C | |
| `account.created` | Created an account | C | |
| `account.exported` | Downloaded their data | C | |
| `account.deleted` | Deleted their account | C | The actor becomes "Deleted user …" afterwards |
| `admin.signin` | Signed in to the admin | A | Every product's admin |
| `admin.signin_refused` | Tried the admin without being an admin | A | outcome = refused; worth an alert |
| `account.suspended` | Suspended *person*: *reason* | A | Xpensefy, Bytenote today |
| `account.reactivated` | Reactivated *person* | A | Xpensefy, Bytenote today |
| `account.deleted_by_admin` | Deleted *person*'s account | A | |
| `account.viewed` | Opened *person*'s details | A | Only where the admin can see personal data (CareDeck patients, Bytenote recoveries) |
| `setting.changed` | Changed *setting* from *a* to *b* | A | Bytenote today |

## peyyala.com and the admin apps

| Key | Sentence | Kind |
|---|---|---|
| `admin.signin` / `admin.signin_refused` | (above) | A |
| `site.content_changed` | Changed *section* of the site | A |
| `site.template_changed` | Switched the site to *template* | A |
| `form.message_received` | A contact form message arrived | C | (the message itself stays in Mail) |
| `mail.reply_sent` | Replied to *conversation* from *address* | A |
| `mail.conversation_deleted` | Deleted *conversation* | A |
| `mail.sending_paused` | SES paused sending for *product* | S |
| `mail.dns_changed` | Changed *record* for *domain* (from Mail's fix-it panels) | A |
| `notebook.todo_done` | Marked *TD-n* done | A |
| `notebook.todo_deleted` | Deleted *TD-n* | A |
| `audit.exported` | Exported *n* events as CSV (*filters*) | A |
| `audit.retention_run` | Removed *n* events older than their retention | S |
| `audit.setting_changed` | Changed *setting* from *a* to *b* (e.g. customer retention 180 → 90 days) | A |
| `audit.retention_undone` | Undid the retention change before it deleted anything | A |
| `audit.source_toggled` | Turned the *source* on / off | A |

## Xpensefy

| Key | Sentence | Kind | Status |
|---|---|---|---|
| `account.suspended` / `account.reactivated` | (above) | A | today |
| `category.created` | Added the category *name* | A | today |
| `category.updated` | Changed *name*: *field* from *a* to *b* | A | today |
| `category.deleted` | Removed the category *name* | A | add |
| `family.created` | Started a family | C | add |
| `family.invite_made` | Made an invite link | C | add |
| `family.joined` | Joined *family* | C | add |
| `family.left` | Left *family* | C | add |
| `family.member_removed` | Removed *person* from the family | C | add |
| `family.sharing_changed` | Now shares *totals / everything* | C | add |
| `export.csv` | Exported expenses as CSV | C | add |
| `reminder.device_added` / `reminder.device_removed` | Turned reminders on / off on *browser* | C | add |
| `demo.reset` | The demo was reset (nightly) | S | add |
| (accounts) | Every-product events above | C, A | add (sign-ins etc.) |

## Bytenote

| Key | Sentence | Kind | Status |
|---|---|---|---|
| `signin.*` | (above) | C | today (`CustomerLog`) |
| `account.suspended` / `account.reactivated` | (above) | A | today |
| `recovery.approved` / `recovery.declined` | Approved / declined *person*'s vault recovery | A | today |
| `setting.changed` | (above) | A | today |
| `recovery.requested` | Asked to recover their vault | C | add |
| `vault.created` | Set a master password | C | add |
| `vault.password_changed` | Changed the master password | C | add |
| `vault.recovery_key_made` | Made a new recovery key | C | add |
| `vault.unlock_failed` | Wrong master password *n* times | C | add (counted, not every try) |
| `uploads.cleaned` | Removed *n* unused uploads (nightly) | S | add |
| `demo.reset` | The demo was reset (nightly) | S | add |

## Onefold

Onefold has two audit logs in its design already. Both keep their own
screens inside Onefold; the Audit app shows them all together.

**Platform** (the people who run Onefold), from `platform-store.ts`:

| Key (Onefold's) | Sentence | Kind |
|---|---|---|
| `hk_ask` | Asked for support access to *organisation*: *why* | P |
| `hk_open` | Opened *organisation*'s portal | P |
| `hk_end` | Ended support access | P |
| `hk_suspend` | Suspended *organisation*'s website: *why* | P |
| `hk_restore` | Restored the website | P |
| `hk_delete` | Planned *organisation*'s deletion | P |
| `hk_keep` | Cancelled the deletion | P |
| `hk_recover` | Recovered access for *email* (*how*) | P |
| `hk_staff` / `hk_staff_rm` / `hk_staff_edit` | Invited / removed staff, changed a staff role | P |
| `hk_solve` | Solved a support request | P |

**Organisation** (its admins and pastors), from `admin-store.ts` and `i18n/en.ts`.
Each row carries the organisation, and the group or church when there is one:

| Key (Onefold's) | Sentence | Kind |
|---|---|---|
| `h_org`, `h_identity`, `h_tpl`, `h_words` | Updated the settings / the name or logo / the template / the website's words | P |
| `h_no_pub`, `h_no_draft`, `h_no_edit`, `h_no_del` | Published / saved as draft / changed / removed a notice | P |
| `h_ch_add`, `h_pl_add` | Added a church / a group | P |
| `h_pe_add`, `h_pe_edit`, `h_pe_rm` | Gave / changed / removed access for *person* | P |
| `h_upi_req`, `h_upi_ok`, `h_upi_no` | Asked to change / approved / rejected the giving details | P |
| `h_sup_ok`, `h_sup_no`, `h_sup_end`, `h_sup_visit` | Allowed / refused / ended Onefold support; support looked inside | P |
| `h_help`, `h_help_org` | Asked Onefold / the organisation's admins for help | P |
| `h_upd` | Updated *x* | P |

Prayer requests are never in either log (Onefold's own rule).
Sign-ins of admins and pastors use the every-product events.

## CareDeck [check]

Health data, so **who looked at what** matters as much as who changed it.

| Key | Sentence | Kind |
|---|---|---|
| `staff.added` / `staff.removed` / `staff.role_changed` | Added / removed *person*, changed their role | A |
| `patient.created` | Added patient *PT-n* | A |
| `patient.viewed` | Opened *PT-n*'s record | A |
| `patient.updated` | Changed *PT-n*'s *fields* | A |
| `patient.exported` | Exported *PT-n*'s record | A |
| `bill.voided` / `bill.refunded` | Voided / refunded bill *n* | A |
| `clinic.setting_changed` | Changed *setting* | A |
| (accounts) | Staff sign-ins | C |

Patient names are not stored in the audit log, only `PT-n`.

## Lineage [check]

| Key | Sentence | Kind |
|---|---|---|
| `tree.created` | Started a family tree | C |
| `tree.invite_sent` / `tree.joined` | Invited *person* / joined the tree | C |
| `tree.role_changed` | Changed *person*'s role to *viewer / editor* | C |
| `person.added` / `person.updated` / `person.removed` | Added / changed / removed a person (by id) | C |
| `link.added` / `link.removed` | Linked / unlinked two people | C |
| (accounts) | Every-product events above | C, A |

## Server and outside services

All **S**. "Who" is the system, or the person behind it when known (the
GitHub user who pushed, the AWS user who made the key).

| Key | Sentence | Source |
|---|---|---|
| `deploy.started` / `deploy.succeeded` / `deploy.failed` | Deploying / deployed / deploy failed: *project* at *commit* (by *GitHub user*, *n* s) | `deploy.sh` on shared-1 |
| `deploy.rolled_back` | Rolled *project* back to *release* | `deploy.sh` |
| `deploy.vercel` | Vercel deployed *project* at *commit*: ready / error | Vercel API |
| `ci.failed` | GitHub Actions failed for *project* (*workflow*) | GitHub API |
| `migration.applied` | Applied *n* migrations to *db*: *names* | `deploy.sh` |
| `backup.succeeded` / `backup.failed` | Backed up *db*: *size*, to *S3 key* / backup failed | backup script (`c7-backups.sh`) |
| `backup.missed` | No backup ran last night | healthchecks.io |
| `restore.tested` | Restored *db* from *copy* as a test: ok in *n* min / failed | restore script |
| `project.added` / `project.removed` | Set up / removed *project* on shared-1 | `c5`/`c6` scripts |
| `env.changed` | Changed *project*'s settings: *names only* | `env-set.sh` |
| `caddy.reloaded` | Reloaded Caddy (*site* changed) | `c4-caddy.sh` |
| `ssh.signin` | *user* signed in to shared-1 over SSH from *short IP* | `auth.log`, read every 5 min |
| `sudo.used` | *user* ran a command as root | `auth.log` (command name only) |
| `server.rebooted` | shared-1 restarted | boot hook |
| `updates.applied` | Installed *n* security updates | unattended-upgrades log |
| `alert.fired` / `alert.cleared` | Disk / memory / site down: *detail* | `c8-alerts.sh`, UptimeRobot |
| `aws.signin` | *user* signed in to the AWS console | CloudTrail |
| `aws.key_created` / `aws.key_deleted` | Made / deleted an access key for *IAM user* | CloudTrail |
| `aws.iam_changed` | Changed *IAM user / policy* | CloudTrail |
| `aws.bucket_policy_changed` | Changed the policy of *bucket* | CloudTrail |
| `aws.firewall_changed` | Changed shared-1's open ports | CloudTrail (Lightsail) |
| `aws.instance_changed` | Created / stopped / deleted *server* | CloudTrail |
| `aws.budget_alert` | Spending passed *n*% of the budget | AWS Budgets email → Mail, or CloudTrail [check] |
| `dns.changed` | Changed *record* in *zone* | Cloudflare audit logs |
| `dns.setting_changed` | Turned *DNSSEC / proxy / …* on or off | Cloudflare audit logs |

## Severity

Every event gets one, from its key. These are the **starting values**; each
one can be changed in Settings › Severity and alerts. The Overview's "Needs a
look" shows warning and critical.

| Severity | Examples |
|---|---|
| critical | `backup.failed`, `backup.missed`, `deploy.failed`, `aws.key_created`, `ssh.signin` from a new place, `admin.signin_refused`, `restore.tested` failed |
| warning | `account.suspended`, `hk_suspend`, `hk_open`, `h_sup_visit`, many `signin.failed` for one account, `alert.fired`, `env.changed` |
| notice | other admin and platform changes |
| info | customer sign-ins, deploys that worked, nightly jobs |
