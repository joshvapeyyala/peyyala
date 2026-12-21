#!/usr/bin/env bash
# Shows how an old server runs its apps: Docker or PM2, its database, its web
# server, where the code is and which repo it came from. READ-ONLY: changes nothing,
# and prints where .env files are but never what's in them.
#
# For TD-21 on caredeck-prod (CareDeck, Lineage). On the server:
#   bash server-look.sh 2>&1 | tee server-look.txt
# Connect with SSH, or in the EC2 console: the instance → Connect → EC2 Instance Connect.
set -uo pipefail

# Each check: its heading, then the command. A check whose tool isn't installed says so.
CHECKS=(
  "Machine"                "hostnamectl 2>/dev/null | grep -E 'Operating|Kernel|Architecture'; uptime; free -h; df -h -x tmpfs -x devtmpfs -x squashfs"
  "Listening ports"        "sudo ss -tlnp"
  "Running services"       "systemctl list-units --type=service --state=running --no-pager --no-legend | awk '{print \$1}'"
  "Docker containers"      "sudo docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
  "Docker Compose"         "sudo docker compose ls"
  "Docker volumes"         "sudo docker volume ls; sudo docker system df"
  "PM2 apps"               "for h in /root /home/*; do u=\$(stat -c %U \"\$h\"); sudo -u \"\$u\" -H bash -lc 'command -v pm2 >/dev/null && pm2 list' 2>/dev/null; done"
  "PostgreSQL"             "psql --version; sudo -u postgres psql -Atc \"select datname, pg_size_pretty(pg_database_size(datname)) from pg_database where not datistemplate\""
  "Other databases"        "command -v mysql mongod redis-server"
  "Nginx sites"            "sudo grep -rhE '^\s*(server_name|proxy_pass|root)' /etc/nginx/sites-enabled /etc/nginx/conf.d"
  "Caddy sites"            "sudo cat /etc/caddy/Caddyfile"
  "HTTPS certificates"     "sudo ls /etc/letsencrypt/live"
  "Git repos and remotes"  "sudo find / -xdev -maxdepth 5 -name .git -type d -not -path '*/node_modules/*' 2>/dev/null | while read -r g; do d=\${g%/.git}; echo \"\$d  \$(sudo git -C \"\$d\" remote get-url origin 2>/dev/null)  \$(sudo git -C \"\$d\" log -1 --format='%h %cs' 2>/dev/null)\"; done"
  "App folders"            "sudo ls -la /srv /opt /var/www /home/* 2>/dev/null"
  ".env files (paths only)" "sudo find / -xdev -maxdepth 6 -name '.env*' -type f -not -path '*/node_modules/*' 2>/dev/null"
  "Uploads folders"        "sudo find / -xdev -maxdepth 6 -type d \\( -name uploads -o -name media \\) -not -path '*/node_modules/*' -not -path '/usr/*' -exec du -sh {} + 2>/dev/null"
  "Scheduled jobs"         "sudo ls /etc/cron.d; for u in root \$(ls /home); do echo \"-- \$u\"; sudo crontab -l -u \"\$u\" 2>/dev/null; done"
)

for ((i = 0; i < ${#CHECKS[@]}; i += 2)); do
  echo; echo "=== ${CHECKS[i]} ==="
  bash -c "${CHECKS[i + 1]}" 2>&1 | grep . || echo "(nothing, or not installed)"
done
echo; echo "=== done ==="
