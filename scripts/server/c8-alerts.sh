#!/usr/bin/env bash
# Phase C, step 8: disk and memory alerts for the server (shared by all
# projects). Run once per server; safe to run again (asks for the ping URL
# again only with --reconfigure, or if it isn't set up yet).
#
#   sudo bash c8-alerts.sh [--reconfigure]
#
# Every 30 minutes /usr/local/sbin/check-server looks at the disk and memory
# and pings a healthchecks.io check: a plain ping when all is well, /fail with
# the reason when not. healthchecks.io emails on a failure, and also when the
# pings stop (the server is down). Without a ping URL it only writes to the
# journal: journalctl -u check-server
# Notes: docs/hosting_december_2026/08-logs-and-monitoring.md#alerts
set -euo pipefail
[[ $EUID -eq 0 ]] || { echo "Run with sudo." >&2; exit 1; }
RECONFIGURE=false
[[ ${1:-} == --reconfigure ]] && RECONFIGURE=true

CONF=/etc/server-alerts.conf

step() { printf '\n==> %s\n' "$*"; }

step "Alert address and limits"
if $RECONFIGURE || [[ ! -f $CONF ]]; then
  read -rp "healthchecks.io ping URL for this server (Enter for none): " PING_URL </dev/tty
  [[ -z $PING_URL || $PING_URL =~ ^https://hc-ping\.com/[A-Za-z0-9/_-]+$ ]] || { echo "That doesn't look like a healthchecks.io ping URL." >&2; exit 1; }
  cat >"$CONF" <<EOF
# Read by /usr/local/sbin/check-server (written by c8-alerts.sh)
PING_URL=$PING_URL

# The limits (08-logs-and-monitoring.md#alerts)
DISK_MAX_PERCENT=70
# Read back from swap in the last 30 minutes, with no build running: memory is short
SWAP_IN_MAX_MB=50
# Memory in use above this at every check for a day (48 checks of 30 minutes)
MEMORY_MAX_PERCENT=80
MEMORY_HIGH_CHECKS=48
# deploy.sh holds this lock while it builds, and touches it when it starts
BUILD_LOCK=/var/lock/shared-build.lock
EOF
  chmod 600 "$CONF"
else
  echo "Already set up (run with --reconfigure to change the ping URL; edit $CONF for the limits)."
fi

step "Check program /usr/local/sbin/check-server"
cat >/usr/local/sbin/check-server <<'PROGRAM'
#!/usr/bin/env bash
# Checks disk and memory and tells healthchecks.io. Run every 30 minutes by
# check-server.timer; can be run by hand: sudo check-server
# Installed by scripts/server/c8-alerts.sh.
set -uo pipefail
# shellcheck source=/dev/null
source /etc/server-alerts.conf
STATE=/var/lib/check-server/state
mkdir -p "$(dirname "$STATE")"

# What the last check saw (none on the first run)
last_swap_in=0 last_building=true memory_high=0
# shellcheck source=/dev/null
[[ -f $STATE ]] && source "$STATE"

problems=()

# Disk
disk=$(df --output=pcent / | tail -1 | tr -dc '0-9')
((disk > DISK_MAX_PERCENT)) && problems+=("Disk ${disk}% used, over ${DISK_MAX_PERCENT}%. Look: sudo du -xh / --max-depth=2 | sort -h | tail")

# A build is running if deploy.sh holds the lock now, or touched it in the last 35 minutes
building=false
if [[ -e $BUILD_LOCK ]]; then
  if ! flock -n "$BUILD_LOCK" true 2>/dev/null || [[ -n $(find "$BUILD_LOCK" -mmin -35 2>/dev/null) ]]; then
    building=true
  fi
fi

# Swap read back in since the last check (pages of 4 KB)
swap_in=$(awk '$1 == "pswpin" { print $2 }' /proc/vmstat)
swap_in_mb=$(( (swap_in - last_swap_in) * 4 / 1024 ))
((swap_in_mb < 0)) && swap_in_mb=0   # the counter starts again after a reboot
if ! $building && ! $last_building && ((swap_in_mb > SWAP_IN_MAX_MB)); then
  problems+=("Memory is short: ${swap_in_mb} MB read back from swap in 30 minutes with no build running. Look: ps -eo user,rss,cmd --sort=-rss | head")
fi

# Memory in use, from what the kernel says is still available
read -r total available < <(awk '/^MemTotal:/ { t = $2 } /^MemAvailable:/ { a = $2 } END { print t, a }' /proc/meminfo)
memory=$(( 100 - available * 100 / total ))
if ((memory > MEMORY_MAX_PERCENT)); then memory_high=$((memory_high + 1)); else memory_high=0; fi
((memory_high >= MEMORY_HIGH_CHECKS)) && problems+=("Memory over ${MEMORY_MAX_PERCENT}% for a day (now ${memory}%): time to move up a plan (02-server.md)")

printf 'last_swap_in=%s\nlast_building=%s\nmemory_high=%s\n' "$swap_in" "$building" "$memory_high" >"$STATE"

summary="disk ${disk}%, memory ${memory}%, swap read back ${swap_in_mb} MB, build running: ${building}"
echo "$summary"
if ((${#problems[@]})); then
  printf 'PROBLEM: %s\n' "${problems[@]}"
  body=$(printf '%s\n' "${problems[@]}" "$summary")
  url_end=/fail
else
  body=$summary
  url_end=""
fi
# Never let a failed ping stop the next check
if [[ -n ${PING_URL:-} ]]; then
  curl -fsS -m 10 --retry 3 -o /dev/null --data-raw "$body" "$PING_URL$url_end" || echo "Couldn't reach healthchecks.io."
fi
((${#problems[@]} == 0))
PROGRAM
chmod 700 /usr/local/sbin/check-server

step "Timer (every 30 minutes)"
cat >/etc/systemd/system/check-server.service <<'EOF'
[Unit]
Description=Check disk and memory, and tell healthchecks.io
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/check-server
EOF
cat >/etc/systemd/system/check-server.timer <<'EOF'
[Unit]
Description=Disk and memory check every 30 minutes

[Timer]
OnBootSec=5min
OnUnitActiveSec=30min

[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now check-server.timer >/dev/null

step "First check"
/usr/local/sbin/check-server || true

step "Done"
systemctl list-timers check-server.timer --no-pager | head -n 2
