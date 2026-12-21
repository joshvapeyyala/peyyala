#!/usr/bin/env bash
# Phase C, step 3: the PostgreSQL server every project's database lives in
# (shared by all projects). Safe to run again.
#
#   sudo bash c3-database-tools.sh
#
# PostgreSQL 18 (server and client tools: psql, pg_dump, pg_restore) from the
# PostgreSQL project's own packages, the same major version as each laptop's
# Docker, so dumps restore both ways. Other client versions are removed, so
# psql and pg_dump always mean this one. Reachable only from this server.
# Settings sized for a 2 GB server go in conf.d/shared.conf.
# Notes: docs/hosting_december_2026/04-databases.md
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive

PG_MAJOR=18
CONF=/etc/postgresql/$PG_MAJOR/main/conf.d/shared.conf

# The table in 04-databases.md, 2 GB column. Raise them when the server moves up a plan.
SETTINGS=(
  "listen_addresses = 'localhost'"
  "shared_buffers = 256MB"
  "effective_cache_size = 768MB"
  "work_mem = 4MB"
  "maintenance_work_mem = 64MB"
  "max_connections = 60"
  "log_min_duration_statement = 500ms"
  "password_encryption = scram-sha-256"
)

step() { printf '\n==> %s\n' "$*"; }

step "PostgreSQL $PG_MAJOR (apt.postgresql.org)"
apt-get update -q
apt-get -y -q install postgresql-common
# Adds the PostgreSQL project's package source and its signing key
/usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
apt-get -y -q install "postgresql-$PG_MAJOR" "postgresql-client-$PG_MAJOR"
mapfile -t others < <(dpkg-query -W -f '${Package} ${Status}\n' 'postgresql-client-[0-9]*' 2>/dev/null |
  awk -v keep="postgresql-client-$PG_MAJOR" '$1 != keep && / installed$/ { print $1 }')
if ((${#others[@]})); then
  echo "Removing other client versions: ${others[*]}"
  apt-get -y -q purge "${others[@]}"
fi

step "Settings: $CONF"
{
  echo "# Written by c3-database-tools.sh; see docs/hosting_december_2026/04-databases.md"
  printf '%s\n' "${SETTINGS[@]}"
} >"$CONF"
chown postgres:postgres "$CONF"
chmod 644 "$CONF"
systemctl enable "postgresql@$PG_MAJOR-main" >/dev/null
systemctl restart "postgresql@$PG_MAJOR-main"

step "Only reachable from this server"
listening=$(ss -Htln 'sport = :5432' | awk '{print $4}')
echo "$listening"
if grep -qvE '^(127\.0\.0\.1|\[::1\]):5432$' <<<"$listening"; then
  echo "PostgreSQL listens beyond localhost: check $CONF." >&2
  exit 1
fi

step "Dropping what RDS needed"
# The RDS certificate bundle from the October setup, if this server has it
rm -f /srv/shared/rds-ca.pem

step "Done"
echo "$(psql --version), $(pg_dump --version | awk '{print $1, $3}'), server $(sudo -u postgres psql -Atc 'show server_version')"
