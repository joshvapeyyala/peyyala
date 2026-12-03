# Deployment: services, domains and how it runs

A one-page reference for where peyyala.com lives and what it depends on. The
step-by-step history (why each choice was made, how it was set up and tested)
is in [docs/deployment_october_2026](../deployment_october_2026/README.md).

Live at **https://peyyala.com** since 25 October 2026. Deploys are automatic on
every push to `main` (since 26 October 2026).

No secrets are written here. They live in the server's `.env`, in GitHub
secrets and in each service's own dashboard.

## The picture

```
Visitor
  │
  ▼
Cloudflare DNS (DNS only, grey cloud)
  peyyala.com      A      → 52.66.16.188
  www.peyyala.com  CNAME  → peyyala.com
  │
  ▼
AWS EC2 "shared-web-1" (Mumbai)
  Caddy: HTTPS (Let's Encrypt), www → peyyala.com, http → https
    └→ 127.0.0.1:3001  PM2 app "peyyala-prod" (Next.js)
          │                    │                    │
          │ private, TLS       │ HTTPS              │ HTTPS
          ▼                    ▼                    ▼
   AWS RDS "shared-db-1"   AWS S3                Brevo (email)
   database peyyala_prod   joshua-portfolio-prod  notifications@peyyala.com
                           (uploads)

Nightly 02:30 IST: database dump → S3 joshua-peyyala-db-backups → ping to healthchecks.io
Push to main → GitHub Actions → SSH → deploy.sh on the server
Admin sign-in → Google OAuth
```

## Services used

| Service | What it's for | Account / name | Cost |
|---|---|---|---|
| **AWS** | Server, database, file storage, backups | Existing account, billed in INR (AISPL). Admin IAM user `joshva-admin` with MFA (root not used day to day) | Free plan (credits) for now, budget alert at $25/month |
| **Cloudflare** | Domain registrar and DNS for peyyala.com | Cloudflare account | Domain paid for 5 years |
| **Let's Encrypt** (through Caddy) | HTTPS certificates, renewed automatically | None needed | Free |
| **Brevo** | Sends the contact-form notification emails | Brevo account. API keys `peyyala-prod` (server) and `peyyala-local-test` (laptop tests) | Free tier |
| **Google Cloud** | "Sign in with Google" for the admin | GCP project `peyyala`, one OAuth client, app in testing with the admin as test user | Free |
| **GitHub** | Code, and automatic deploys (GitHub Actions) | Repo on the `joshvapeyyala` account | Free |
| **healthchecks.io** | Emails an alert if the nightly backup doesn't run | healthchecks.io account | Free |
| **UptimeRobot** | Planned: checks `/api/health` every 5 minutes (Phase G, not set up yet) | | Free |

## Domain: peyyala.com

| | |
|---|---|
| Registrar | Cloudflare Registrar |
| Registered | October 2026, for 5 years |
| Expires | **24 October 2031**. Auto-renew is on, but the card on file isn't yours: add your own payment method before then |
| DNS | Cloudflare, "DNS only" (grey cloud), so traffic goes straight to the server and Caddy handles HTTPS |
| Transfer lock | On |
| DNSSEC | On, published at the .com registry |
| CAA | Let's Encrypt and Sectigo, plus the authorities Cloudflare adds for its Universal SSL |

### DNS records

| Name | Type | Value | Why |
|---|---|---|---|
| `peyyala.com` | A | `52.66.16.188` | The server's fixed (Elastic) IP |
| `www.peyyala.com` | CNAME | `peyyala.com` | Caddy redirects it to `peyyala.com` |
| Brevo records | TXT / CNAME | Set up in Phase D | Proves Brevo may send as peyyala.com: ownership, DKIM, DMARC |
| `_dmarc` | TXT | `p=none` for now | Planned to change to `p=quarantine` after a few clean weeks |
| CAA | CAA | See above | Which authorities may issue certificates |

Emails go out as **Peyyala `<notifications@peyyala.com>`**. SPF, DKIM and DMARC
all pass. There's no mailbox at peyyala.com: replies go to the visitor's
address, because each notification sets Reply-To to them.

## AWS resources

All in **ap-south-1 (Mumbai)**. "Shared" resources are meant to host the other
projects too, each with its own user, folder, database and port.

| Resource | Name | Details |
|---|---|---|
| EC2 server | `shared-web-1` | `t3.small` (2 vCPU, 2 GB RAM), Ubuntu 26.04 LTS, zone ap-south-1b, 30 GB gp3 encrypted disk, 4 GB swap, Standard CPU credits, IMDSv2 required |
| Elastic IP | | `52.66.16.188`, attached to `shared-web-1` |
| SSH key pair | `shared-web-key` | ED25519. Private key on the laptop, backed up |
| Security group | `shared-web-sg` | Ports 80 and 443 open; 22 (SSH) key-only |
| RDS database server | `shared-db-1` | PostgreSQL 18.3, `db.t4g.micro`, 20 GB gp3, zone ap-south-1b, private (no public access), encrypted, TLS required (`rds.force_ssl`), deletion protection, automatic backups kept 1 day (7 after the paid-plan upgrade) |
| Security group | `shared-db-sg` | Port 5432 from `shared-web-sg` only |
| Database | `peyyala_prod` | Its own login `peyyala_prod`, which can't see other projects' databases |
| S3 bucket | `joshua-portfolio-prod` | Live uploads (screenshots, resume). Files publicly readable |
| S3 bucket | `joshua-portfolio-dev` | Uploads from the laptop, so tests never touch live files |
| S3 bucket | `joshua-peyyala-db-backups` | Nightly database dumps. Private, versioned, deleted after 30 days |
| IAM user | `joshua-portfolio-prod-app` | The server's key, for the prod bucket only |
| IAM user | `joshua-portfolio-dev-app` | The laptop's key, for the dev bucket only |
| IAM user | `shared-backup` | Can only add files to the backups bucket (not read or delete them) |
| Budget | My Monthly Cost Budget | Alert at $25/month |

## On the server

| What | Where / how |
|---|---|
| Web server | Caddy 2. One file per site in `/etc/caddy/sites/`. Compresses responses; `/api/health` is never cached |
| App process | PM2, app `peyyala-prod`, one process (fork mode), on `127.0.0.1:3001`, restarts if it uses over 1 GB. Starts at boot (`pm2-peyyala` service). Config: `ecosystem.config.cjs` |
| Logs | `pm2 logs peyyala-prod`. Rotated, kept 14 days |
| Runtime | Node 22, pnpm, PostgreSQL 18 client tools |
| Project user | `peyyala` (no password, no sudo) |
| Project folder | `/srv/peyyala/prod`: `releases/` (last 3), `current` (the live one), `backups/` (last 5 pre-migration dumps), `.env`, `deploy.sh` |
| Settings | `/srv/peyyala/prod/.env`, readable by `peyyala` only. The list of settings is in the [deployment README](../deployment_october_2026/README.md#the-production-env) |
| RDS certificate | `/srv/shared/rds-ca.pem`, so the database connection is verified |
| Security | Automatic security updates, fail2ban, time zone IST |
| Nightly backups | systemd timer `backup-databases.timer` at 02:30 IST → `s3://joshua-peyyala-db-backups/<project>/`, then a ping to healthchecks.io |

Setup scripts for all of this: `scripts/server/` (c1 to c7, `env-set.sh`,
`f1-deploy-key.sh`).

## How a deploy works

1. Push (or fast-forward) `main` on GitHub.
2. **GitHub Actions** (`.github/workflows/deploy.yml`) runs lint and the type
   check. If either fails, nothing is deployed.
3. It connects to the server over SSH with a deploy key that can only run
   `deploy.sh` (secrets: `DEPLOY_SSH_KEY`, `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS`).
4. **`deploy.sh`** on the server:
   - downloads `main` into a new release folder, installs and builds it (the
     build runs on the server because it reads the private database)
   - if there are new migrations, backs up the database first, then migrates
   - switches `current` to the new release and restarts PM2 (2 to 5 seconds of
     downtime)
   - checks `/api/health` for the new commit, and switches straight back to
     the previous release if it isn't healthy
5. GitHub Actions checks `https://peyyala.com/api/health` from outside.

Push to live takes about 70 seconds. Only one deploy runs at a time. `main` is
protected from deletion and force-pushes.

Going back by hand: on the server, `sudo -iu peyyala` then
`/srv/peyyala/prod/deploy.sh rollback`. More everyday commands are in the
[deployment README](../deployment_october_2026/README.md#everyday-commands).

## Laptop vs live

| | Laptop | Live |
|---|---|---|
| Address | `http://localhost:3000` | `https://peyyala.com` |
| Database | PostgreSQL 18 in Docker | RDS `peyyala_prod` |
| Uploads | S3 `joshua-portfolio-dev` | S3 `joshua-portfolio-prod` |
| Email | Printed in the terminal | Brevo |
| Sign-in | Same Google OAuth client, `localhost` addresses | `https://peyyala.com/api/auth/callback/google` |
| Branch | `dev` | `main` |

There is no staging environment.

## Still to do

From the deployment plan (Phase G onwards):

- [ ] **AWS Free plan:** note when the credits end and upgrade to the paid plan
      before then, or AWS closes the account. After upgrading, raise RDS
      backup retention to 7 days and consider a bigger server.
- [ ] Set up UptimeRobot on `https://peyyala.com/api/health`.
- [ ] Practise restoring a nightly backup into a scratch database.
- [ ] DMARC `p=none` → `p=quarantine` (it was due mid-November 2026).
- [ ] Monthly: check the AWS bill against the budget.
- [ ] Before April 2027: move from Node 22 to Node 24.
- [ ] Before September 2031: put your own card on the domain renewal.
- [ ] Phase H: move the other projects onto the shared server and database,
      then delete the old AWS resources.
