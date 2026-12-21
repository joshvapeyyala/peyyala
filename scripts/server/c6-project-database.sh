#!/usr/bin/env bash
# Phase C, step 6: a project's database, its own login, and the start of its
# production .env. Run once per project; safe to run again.
#
#   sudo bash c6-project-database.sh <project> <domain>
#   sudo bash c6-project-database.sh peyyala admin.peyyala.com
#
# <domain> is the address people sign in at (BETTER_AUTH_URL): for peyyala,
# the admin portal, whose settings this .env is (the public site has its own
# customer.env, see scripts/deploy.sh).
#
# The database lives on this server (c3-database-tools.sh installs it). The
# database <project>_prod and the login <project>_prod are made as the local
# postgres user, so no admin password is asked for. The login's password is
# generated here and written straight into /srv/<project>/prod/.env (readable
# by the project user only): nobody needs to see it. Settings that come from
# elsewhere (Google, S3 key, email) are left blank to fill in by hand.
# Notes: docs/hosting_december_2026/04-databases.md
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
[[ $# -eq 2 ]] || { echo "Usage: sudo bash c6-project-database.sh <project> <domain>" >&2; exit 1; }
PROJECT=$1 DOMAIN=$2
[[ $PROJECT =~ ^[a-z][a-z0-9-]*$ && $DOMAIN =~ ^[a-z0-9.-]+$ ]] || { echo "Unexpected characters in the arguments." >&2; exit 1; }
id "$PROJECT" >/dev/null 2>&1 || { echo "User $PROJECT doesn't exist: run c5-project-home.sh first." >&2; exit 1; }
command -v psql >/dev/null || { echo "PostgreSQL isn't installed: run c3-database-tools.sh first." >&2; exit 1; }

NAME=${PROJECT//-/_}_prod          # database and login, e.g. peyyala_prod
ENV_FILE=/srv/$PROJECT/prod/.env

step() { printf '\n==> %s\n' "$*"; }

# Connects as the project's login over localhost, the way the site does, with
# the password from the environment rather than the command line (where other
# processes could see it)
project_psql() {
  sudo -u "$PROJECT" env PGHOST=localhost PGPORT=5432 PGDATABASE="$NAME" PGUSER="$NAME" PGPASSWORD="$1" \
    PGCONNECT_TIMEOUT=10 psql -X -w -qtA -c "${2:-select 1}"
}
url_password() { grep -m 1 '^DATABASE_URL=' "$ENV_FILE" | sed -E 's#^DATABASE_URL="?postgres://[^:]+:([^@]+)@.*#\1#'; }

if [[ -f $ENV_FILE ]] && project_psql "$(url_password)" >/dev/null 2>&1; then
  step "Already set up: $NAME connects with the password in $ENV_FILE. Nothing to do."
  exit 0
fi

# Letters and digits only, so it never needs escaping in DATABASE_URL
DB_PW=$(openssl rand -hex 24)

step "Database $NAME and login $NAME"
# The SQL, password included, goes in on stdin, not the command line
sudo -u postgres psql -X -q -v ON_ERROR_STOP=1 -d postgres <<SQL
\set name '$NAME'
\set pw '$DB_PW'
SELECT format('CREATE ROLE %I LOGIN', :'name') WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'name') \gexec
SELECT format('ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD %L', :'name', :'pw') \gexec
SELECT format('CREATE DATABASE %I OWNER %I', :'name', :'name') WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = :'name') \gexec
-- Only its own login (and postgres) may open it
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', :'name') \gexec
SELECT format('GRANT CONNECT, TEMPORARY ON DATABASE %I TO %I', :'name', :'name') \gexec
-- No project login may open the default database to look around
REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
SQL

DATABASE_URL="postgres://$NAME:$DB_PW@localhost:5432/$NAME"

step "Settings file $ENV_FILE"
if [[ -f $ENV_FILE ]]; then
  # Keep everything else; only the database line changes
  tmp=$(mktemp)
  awk -v line="DATABASE_URL=\"$DATABASE_URL\"" '/^DATABASE_URL=/ { print line; next } { print }' "$ENV_FILE" >"$tmp"
  install -o "$PROJECT" -g "$PROJECT" -m 600 "$tmp" "$ENV_FILE"
  rm -f "$tmp"
  echo "Existing file kept; DATABASE_URL updated."
else
  AUTH_SECRET=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=\n')
  tmp=$(mktemp)
  cat >"$tmp" <<EOF
# Production settings for $PROJECT. Readable by the $PROJECT user only.
# Started by scripts/server/c6-project-database.sh; fill in the blanks by hand
# (env-set.sh). See docs/deployment_october_2026/README.md, "The production .env".

# Database: this project's own login, on this server
DATABASE_URL="$DATABASE_URL"

# Sign-in (generated here; different from the laptop's)
BETTER_AUTH_SECRET=$AUTH_SECRET
BETTER_AUTH_URL=https://$DOMAIN
# Google Cloud Console > Credentials > the OAuth client
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
# The only Google account allowed into the admin
ADMIN_EMAIL=

# Uploads
S3_BUCKET=joshua-portfolio-prod
S3_REGION=ap-south-1
# The joshua-portfolio-prod-app user's access key
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
STORAGE_PUBLIC_URL=https://joshua-portfolio-prod.s3.ap-south-1.amazonaws.com

# Email (Brevo until TD-30 moves it to SES)
MAIL_DRIVER=brevo
MAIL_TO=
MAIL_FROM=
BREVO_API_KEY=

# Caddy is the only proxy in front of the site
TRUSTED_PROXIES=1
EOF
  install -o "$PROJECT" -g "$PROJECT" -m 600 "$tmp" "$ENV_FILE"
  rm -f "$tmp"
fi

step "Checking the new login"
project_psql "$DB_PW" "select 'connected as ' || current_user || ' to ' || current_database() || ', ' || version()"
if sudo -u "$PROJECT" env PGHOST=localhost PGUSER="$NAME" PGPASSWORD="$DB_PW" PGDATABASE=postgres PGCONNECT_TIMEOUT=10 \
  psql -X -w -qtA -c 'select 1' >/dev/null 2>&1; then
  echo "Warning: $NAME can open the postgres database; CONNECT wasn't revoked." >&2
else
  echo "$NAME can't open the postgres database: good."
fi

step "Done"
