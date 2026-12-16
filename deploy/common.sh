# Shared by the website's server scripts. The values can be replaced only to rehearse on another computer.
set -euo pipefail
umask 027

APP_ROOT="${APP_ROOT:-/opt/extramile-website}"
DATA_DIR="${DATA_DIR:-/var/lib/extramile-website}"
ENV_FILE="${ENV_FILE:-/etc/extramile-website.env}"
SERVICE_CONTROL="${SERVICE_CONTROL:-sudo /usr/bin/systemctl}"
MIN_MEMORY_MB="${MIN_MEMORY_MB:-2000}"
APP_USER="extramile-web"
SERVICE="extramile-website"
PORT="${PORT:-3100}"
DB="$DATA_DIR/website.db"
MEDIA="$DATA_DIR/media"
BACKUPS="$DATA_DIR/backups"

say() { printf '\n==> %s\n' "$*"; }
ok() { printf '    %s\n' "$*"; }
fail() { printf '\nFAILED: %s\n' "$*" >&2; exit 1; }
service() { $SERVICE_CONTROL "$1" "$SERVICE"; }

# The home page shows the site is up; the second address shows it can read its database.
healthy() {
  for _ in $(seq 1 "${1:-40}"); do
    if curl -fsS -m 10 -o /dev/null "http://127.0.0.1:$PORT/" 2>/dev/null &&
       curl -fsS -m 10 -o /dev/null "http://127.0.0.1:$PORT/cms-api/users/init" 2>/dev/null; then return 0; fi
    sleep 1
  done
  return 1
}

# One update or restore at a time.
lock() {
  mkdir "$DATA_DIR/.busy" 2>/dev/null || fail "another update or restore is running. If you are sure it is not, remove $DATA_DIR/.busy"
}
unlock() { rmdir "$DATA_DIR/.busy" 2>/dev/null || true; }
