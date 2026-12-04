# The move

From three servers to one, finished before the Free plan ends on
**3 January 2027**. Each week's steps are ticked in the
[overview's checklist](00-overview.md#checklist) and written in the log.

## Week 1 (by 13 Dec): know, then build the new server

**Know what's there** ([01](01-current-setup-and-bill.md#still-unknown)):
1. Run `scripts/aws/inventory.sh` in CloudShell; paste the output into the log.
2. For each unknown service (CloudFront, Glue, SQS, SNS): what made it, is it
   used. Decide keep or delete.
3. Log in to `caredeck-prod`: how CareDeck runs (Docker? its database?),
   where its code is, its domain's DNS.
4. In Billing: check the paid plan accepts your payment method.

**Build `shared-1`** ([02](02-server.md)):
5. Create the Lightsail server, static IP, firewall, automatic snapshots, tags.
6. Adapt and run the setup scripts; PostgreSQL 18 on the server.
7. Backups to S3 running; one dump restore and one snapshot restore tested
   ([05](05-backups-and-restore.md#restore-drills)); test server and its IP deleted.
8. Alerts: UptimeRobot, healthchecks.io, disk and memory ([08](08-logs-and-monitoring.md#alerts)).

## Week 2 (by 20 Dec): move the projects

Each move: set it up on the new server, test it there **before** changing
DNS (open it with the server's IP in the laptop's `hosts` file), then point
DNS at the new IP. Lower the DNS TTL to 5 minutes a day before.

### peyyala.com

The **new** site (branch `f/joshua/new_portofolio`) goes live here, instead
of moving the old one.

1. Final dump of the old `peyyala_prod` on RDS to S3 and the laptop (the old
   app's data; kept, not restored).
2. `c5`, `c6` (new empty `peyyala_prod`), `env-set.sh`, `f1` on `shared-1`.
3. GitHub repo secrets `DEPLOY_HOST` and `DEPLOY_KNOWN_HOSTS` → the new server.
4. `deploy.sh`: migrations and the build lock back in ([07](07-deploys.md)).
5. Merge the branch to `main`; the deploy runs; test on the new IP.
6. DNS: `peyyala.com` and `www` → new static IP; `c4-caddy.sh peyyala peyyala.com 3001`.
7. Check HTTPS, both templates, phone and desktop, `/api/health`.

The admin, contact form and email (the [backend plan](../plans/backend/00-overview.md))
are built afterwards against this server's database. Its Steps 0, 9 and 10
change to this setup.

### CareDeck

No real users, so no quiet hour needed.

1. Dump its database on `caredeck-prod`; copy its files (uploads) if any.
2. Its repo gets the standard deploy (`deploy.sh`, `ecosystem.config.cjs`,
   workflow, `/api/health`) if it doesn't have one ([03](03-projects.md#adding-a-project)).
3. Set it up on `shared-1` as `caredeck`, port 3002; restore the dump.
4. Test on the new IP; DNS `caredeck.in` → new IP; Caddy site.

### The others

Xpensefy, Bytenote, Onefold, Lineage: each one only when you want it
online. Same steps, ports from [03](03-projects.md#the-list).

## Week 3 (by 27 Dec): clean up

After 3 days with no traffic on the old servers (check their Caddy logs):

1. Final dumps of every database still on the old servers → S3 **and** the
   laptop (`C:/Users/J/source/backups/`). Log the file names.
2. Delete `caredeck-prod`, then release its Elastic IP `15.206.77.80`.
3. Delete `shared-web-1`, then release its Elastic IP `52.66.16.188`.
4. Delete `shared-db-1` **without** a final RDS snapshot (the dumps are the
   copy; a snapshot would keep billing). Its Secrets Manager secret goes with it.
5. Delete leftover EC2 disks and snapshots, and the unused services from Week 1.
6. Review the IAM users and buckets: delete what no project uses.
7. Run `scripts/aws/inventory.sh` again. Only `shared-1`, its static IP, its
   snapshots and the S3 buckets should be left. Paste it into the log.
8. Retire Brevo when SES sends for peyyala.com (or keep it until then).

## By 31 Dec: costs under control

1. **Upgrade the account to the paid plan** (Billing → Free plan → Upgrade).
   Credits left over stay.
2. Budget to $20 with alerts; Cost Anomaly Detection on; `project` cost
   allocation tag on ([09](09-costs-and-cleanup.md)).
3. Update `docs/deployment_october_2026/README.md` to point here.
4. Early January: first monthly check against ≈ $14–15
   ([09](09-costs-and-cleanup.md#monthly-check)).

## If something goes wrong

| Problem | Do |
|---|---|
| A site misbehaves after the DNS change | Point DNS back to the old IP (TTL is 5 minutes); fix; try again. The old servers stay until Week 3 for this |
| The new server is too small | Move up a plan ([02](02-server.md#moving-to-a-bigger-plan)) |
| The move runs late | Upgrade the account first (by 31 Dec), so nothing is closed; finish the move in January, paying ≈ $1.50 a day for the old servers |
