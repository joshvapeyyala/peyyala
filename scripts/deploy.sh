#!/usr/bin/env bash
# Puts the latest code from main live, or goes back to the previous release.
# Runs on the server, as the project's user (peyyala). Builds and restarts both
# portals together: the public site and the admin.
#
#   deploy.sh            deploy the latest main
#   deploy.sh rollback   switch back to the previous release
#
# Each deploy gets its own folder in releases/; "current" points at the live
# one. Until the switch (step 8) visitors see the old release, so any earlier
# failure leaves the site untouched. After the switch, a failed health check
# switches straight back. Migrations run before the build (the build reads the
# database); when any are pending, a copy of the database is saved first.
# Rollback switches the code only, which is why migrations follow the
# safe-change rule (docs/deployment_october_2026/05-migrations.md).
#
# The server keeps its own copy at $BASE/deploy.sh and replaces it from each
# release that goes live. Full notes: docs/deployment_october_2026/06-deploy-script.md
#
# Listing with ls is fine here: this script names every release and backup
# itself (date_commit), so there are no spaces or odd characters.
# shellcheck disable=SC2012
set -Eeuo pipefail

# --- This project. For another project, copy the file and change these. ---
BASE=${DEPLOY_BASE:-/srv/peyyala/prod}                # releases/, current, .env, backups/
REPO=${DEPLOY_REPO:-https://github.com/joshvapeyyala/peyyala.git}
BRANCH=${DEPLOY_BRANCH:-main}
# Each portal: PM2 name, folder, port (these three must match
# ecosystem.config.cjs), its settings file in $BASE, what its /api/health
# says when well, and a page that must answer 200.
#   .env: the admin's, with DATABASE_URL (c6) and the secrets (env-set.sh)
#   customer.env: the public site's, no secrets (made empty if missing)
PORTALS=(
  'peyyala-prod       src/customer 3001 customer.env "ok":true        /'
  'peyyala-admin-prod src/admin    3007 .env         "hasError":false /login'
)
KEEP_RELEASES=3
KEEP_BACKUPS=5                                        # database copies saved before migrations
HEALTH_WAIT=60                                        # seconds to wait for a healthy start
# ----------------------------------------------------------------------------

# Shared by every project on the server: one install and build at a time, so
# two never fill the memory together. The server makes this file at boot
# (c2-site-tools.sh), writable by every project; the alerts (c8-alerts.sh)
# read it to tell a build from a memory problem.
BUILD_LOCK=${DEPLOY_BUILD_LOCK:-/var/lock/shared-build.lock}
BUILD_LOCK_WAIT=900                                   # seconds to wait for another project's build
BUILD_MEMORY_MB=1024                                  # Node's memory limit while building; swap covers peaks

RELEASES=$BASE/releases
CURRENT=$BASE/current
BACKUPS=$BASE/backups
ENV_FILE=$BASE/.env                                   # also where the deploy reads DATABASE_URL

# A release that isn't live yet: deleted if the deploy stops before the switch
DISCARD=""

step() { printf '\n==> %s\n' "$*"; }
fail() {
  printf '\n✗ %s\n' "$*" >&2
  [[ -z $DISCARD ]] || rm -rf "$DISCARD"
  exit 1
}
# Any failing command stops the script. Reported once, by the script itself,
# not again by each ( ... ) step it ran in.
on_error() {
  ((BASH_SUBSHELL == 0)) || return 0
  printf '\n✗ Stopped: "%s" failed (line %s).%s\n' "$1" "$2" "${DISCARD:+ The live site was not changed.}" >&2
  [[ -z $DISCARD ]] || rm -rf "$DISCARD"
}
trap 'on_error "$BASH_COMMAND" "$LINENO"' ERR

# The release folder "current" points at, or nothing before the first deploy
live_release() { if [[ -L $CURRENT ]]; then readlink -f "$CURRENT"; fi; }

# Points "current" at a release in one step: visitors never see it half-switched
point_current_at() {
  ln -sfn "$1" "$CURRENT.next"
  mv -Tf "$CURRENT.next" "$CURRENT"
}

# Starts the app from "current", or restarts it (a few seconds of downtime)
restart_app() {
  pm2 startOrRestart "$CURRENT/ecosystem.config.cjs" --update-env >/dev/null
  pm2 save >/dev/null
}

# Waits until a portal's /api/health says it's well for the given commit, then
# checks one page too: it goes through proxy.ts, which /api/health doesn't
portal_healthy() {
  local app=$1 port=$2 ok=$3 path=$4 commit=$5 answer="" page=""
  for ((i = 0; i < HEALTH_WAIT; i += 2)); do
    # Not -f: a 503's body says what's wrong
    answer=$(curl -sS --max-time 5 "http://127.0.0.1:$port/api/health" 2>/dev/null || true)
    if [[ $answer == *"$ok"* && $answer == *"\"commit\":\"$commit\""* ]]; then
      page=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$port$path" 2>/dev/null || true)
      if [[ $page == 200 ]]; then
        echo "$app healthy: $answer, $path $page"
        return 0
      fi
      answer="$answer, but $path answered ${page:-nothing}"
    fi
    sleep 2
  done
  echo "$app not healthy after ${HEALTH_WAIT}s. Last answer: ${answer:-none}" >&2
  return 1
}

# Every portal healthy for the given commit (each is checked, so the output
# names every one that isn't)
healthy() {
  local commit=$1 well=0 portal app folder port env ok path
  for portal in "${PORTALS[@]}"; do
    read -r app folder port env ok path <<<"$portal"
    portal_healthy "$app" "$port" "$ok" "$path" "$commit" || well=1
  done
  return "$well"
}


commit_of() { cat "$1/.commit" 2>/dev/null || echo unknown; }

# Waits until no other project is installing or building, then holds the lock
# until build_done (or until this script ends). Opened read-only: the file
# belongs to root, and a lock doesn't need to write. The touch tells the alerts
# a build just started.
wait_for_build_turn() {
  [[ -e $BUILD_LOCK ]] || fail "$BUILD_LOCK is missing: run c2-site-tools.sh on the server (it makes it at every boot)."
  exec 8<"$BUILD_LOCK"
  if ! flock -n 8; then
    echo "Another project is building; waiting up to $((BUILD_LOCK_WAIT / 60)) minutes"
    flock -w "$BUILD_LOCK_WAIT" 8 || fail "Still waiting after $((BUILD_LOCK_WAIT / 60)) minutes. The live site was not changed."
  fi
  touch -c "$BUILD_LOCK"
}
build_done() { exec 8<&-; }

deploy() {
  local previous release commit name
  previous=$(live_release)

  step "1/10 Downloading $BRANCH"
  local incoming=$RELEASES/.incoming
  rm -rf "$incoming"
  git clone --quiet --depth 1 --branch "$BRANCH" "$REPO" "$incoming"
  commit=$(git -C "$incoming" rev-parse --short HEAD)
  name="$(date +%Y-%m-%d_%H%M%S)_$commit"
  release=$RELEASES/$name
  mv "$incoming" "$release"
  echo "$commit" >"$release/.commit"
  echo "Release $name"
  DISCARD=$release

  step "2/10 Installing packages"
  wait_for_build_turn
  (cd "$release" && pnpm install --frozen-lockfile --reporter=silent)

  step "3/10 Linking settings"
  local portal app folder port env ok path
  for portal in "${PORTALS[@]}"; do
    read -r app folder port env ok path <<<"$portal"
    ln -s "$BASE/$env" "$release/$folder/.env.local"
  done

  # The database scripts take DATABASE_URL from the environment when it's set
  local url pending
  url=$(grep -m 1 '^DATABASE_URL=' "$ENV_FILE" | cut -d= -f2- | sed -e "s/^[\"']//" -e "s/[\"']\$//")
  [[ -n $url ]] || fail "DATABASE_URL is missing from $ENV_FILE."

  step "4/10 Checking for migrations"
  pending=$(cd "$release" && DATABASE_URL=$url pnpm --silent db:migrate --pending | tail -n 1)
  [[ $pending =~ ^[0-9]+$ ]] || fail "Couldn't count pending migrations (got: $pending)."
  echo "$pending pending"

  if ((pending > 0)); then
    step "5/10 Saving a copy of the database first"
    local backup
    backup=$BACKUPS/$(date +%Y-%m-%d_%H%M%S)_before_$commit.dump
    (umask 077 && pg_dump --format=custom --no-owner --file="$backup" "$url")
    echo "Saved $(du -h "$backup" | cut -f1) to $backup"
    ls -1t "$BACKUPS"/*.dump | tail -n +$((KEEP_BACKUPS + 1)) | xargs -r rm --
  else
    step "5/10 No migrations, no copy needed"
  fi

  step "6/10 Migrating"
  (cd "$release" && DATABASE_URL=$url pnpm --silent db:migrate)
  # The starting rows (settings, essentials). Adds only what's missing, so it's
  # safe on every deploy; on the first one it fills the empty database the
  # build reads from.
  (cd "$release" && DATABASE_URL=$url pnpm --silent db:seed)

  step "7/10 Building"
  # One after the other, never together: each build alone fits the memory
  for portal in "${PORTALS[@]}"; do
    read -r app folder port env ok path <<<"$portal"
    echo "Building $app ($folder)"
    if [[ -n $previous && -d $previous/$folder/.next/cache ]]; then
      mkdir -p "$release/$folder/.next"
      cp -a "$previous/$folder/.next/cache" "$release/$folder/.next/cache"
    fi
    (cd "$release/$folder" && NODE_OPTIONS=--max-old-space-size=$BUILD_MEMORY_MB pnpm --silent build)
  done
  build_done

  step "8/10 Going live"
  DISCARD=""
  point_current_at "$release"
  restart_app

  step "9/10 Health check"
  if ! healthy "$commit"; then
    if [[ -n $previous ]]; then
      echo "Switching back to $(basename "$previous")" >&2
      point_current_at "$previous"
      restart_app
      healthy "$(commit_of "$previous")" || echo "The previous release isn't healthy either. Check: pm2 logs" >&2
    fi
    rm -rf "$release"
    fail "Release $name failed its health check and was removed. See: pm2 logs"
  fi

  step "10/10 Tidying up"
  # Newest first by name (names start with the date); never the live one
  ls -1 "$RELEASES" | sort -r | tail -n +$((KEEP_RELEASES + 1)) | while read -r old; do
    [[ $RELEASES/$old == "$release" ]] || rm -rf "${RELEASES:?}/$old"
  done
  # This script's own copy, from the release now live. A new file, not an
  # overwrite, so the run in progress keeps reading the old one.
  cp "$release/scripts/deploy.sh" "$BASE/deploy.sh.next"
  chmod +x "$BASE/deploy.sh.next"
  mv -f "$BASE/deploy.sh.next" "$BASE/deploy.sh"

  printf '\n✓ Live: %s (commit %s)\n' "$name" "$commit"
}

rollback() {
  local live target
  live=$(live_release)
  [[ -n $live ]] || fail "Nothing is live yet."
  # The release just older than the live one
  target=$(ls -1 "$RELEASES" | sort | awk -v live="$(basename "$live")" '$0 == live { print prev } { prev = $0 }')
  [[ -n $target ]] || fail "There's no release older than $(basename "$live") to go back to."

  step "Switching back from $(basename "$live") to $target"
  point_current_at "$RELEASES/$target"
  restart_app

  step "Health check"
  healthy "$(commit_of "$RELEASES/$target")" || fail "$target isn't healthy. Check: pm2 logs"
  printf '\n✓ Live: %s\n' "$target"
}

main() {
  [[ -f $ENV_FILE ]] || fail "$ENV_FILE is missing. Create it first (c6-project-database.sh)."
  # The public site's settings are all optional: an empty file is fine
  [[ -f $BASE/customer.env ]] || (umask 077 && : >"$BASE/customer.env")
  mkdir -p "$RELEASES" "$BACKUPS"
  # Database copies saved before migrations: this user only
  chmod 700 "$BACKUPS"
  # One deploy or rollback at a time
  exec 9>"$BASE/.deploy.lock"
  flock -n 9 || fail "Another deploy or rollback is running. Try again when it's finished."

  case "${1:-deploy}" in
    deploy) deploy ;;
    rollback) rollback ;;
    *) fail "Unknown command \"$1\". Use: deploy.sh [deploy|rollback]" ;;
  esac
}

main "$@"
