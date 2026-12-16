#!/usr/bin/env bash
# Connects the website's enquiry form to the CRM on the same server, or disconnects it.
# deploy.ps1 -ConnectCrm / -DisconnectCrm runs this as root:
#   bash server-connect-crm.sh on|off
#
# on:  backs up the CRM, blocks its enquiry entrance from the internet, gives both programs
#      the same new key, and checks the result without saving any enquiry.
# off: removes the key from both programs. The internet stays blocked.
#
# If a step fails, the settings from before it return. The key is never shown.
. "$(dirname "$0")/common.sh"

MODE="${1:-}"
CRM_DIR="${CRM_DIR:-/opt/extramile-crm}"
CRM_ENV="$CRM_DIR/.env.production"
CRM_BACKUPS="${CRM_BACKUPS:-/var/lib/extramile/backups}"
CRM="http://127.0.0.1:3001"
ENTRANCE="/api/integrations/website/enquiries"
CADDY="${CADDY:-/etc/caddy/Caddyfile}"
BLOCK="respond /api/integrations/* 404"

[ "$(id -u)" -eq 0 ] || fail "run this as root"
case "$MODE" in on | off) ;; *) fail "say on or off" ;; esac
for file in "$CRM_ENV" "$ENV_FILE" "$CADDY"; do [ -f "$file" ] || fail "$file is missing"; done

crm_healthy() {
  for _ in $(seq 1 "${1:-30}"); do
    curl -fsS -m 5 -o /dev/null "$CRM/health" 2>/dev/null && return 0
    sleep 1
  done
  return 1
}
crm_healthy 3 || fail "the CRM is not answering. Nothing was changed"
healthy 3 || fail "the website is not answering. Nothing was changed"

WORK="$(mktemp -d)"
chmod 700 "$WORK"
trap 'rm -rf "$WORK"' EXIT

# Replaces or adds NAME=value, keeping the file's owner and permissions.
put() {
  local file="$1" name="$2" value="$3"
  { grep -v "^$name=" "$file" || true; } > "$WORK/new"
  [ -z "$(tail -c 1 "$WORK/new")" ] || echo >> "$WORK/new"
  printf '%s=%s\n' "$name" "$value" >> "$WORK/new"
  cat "$WORK/new" > "$file"
}

# What the CRM's entrance answers to an empty enquiry, which it can never save.
# The key goes in through a pipe, so it does not appear in the list of running programs.
answer() {
  printf 'header = "Authorization: Bearer %s"\n' "$1" |
    curl -s -m 10 -o /dev/null -w '%{http_code}' -K - -H 'Content-Type: application/json' -d '{}' "$CRM$ENTRANCE" || true
}

restart_both() {
  $SERVICE_CONTROL restart extramile-crm && crm_healthy && service stop && service start && healthy
}

cp "$CRM_ENV" "$WORK/crm.env"
cp "$ENV_FILE" "$WORK/website.env"
put_back() {
  cat "$WORK/crm.env" > "$CRM_ENV"
  cat "$WORK/website.env" > "$ENV_FILE"
  if restart_both; then fail "$1. The earlier settings are back, and the CRM and website are answering"; fi
  fail "$1. The earlier settings are back, but the CRM or website is not answering. Check now: systemctl status extramile-crm extramile-website"
}

if [ "$MODE" = off ]; then
  say "Disconnecting (the CRM restarts)"
  put "$CRM_ENV" WEBSITE_ENQUIRY_KEY ""
  put "$ENV_FILE" CRM_ENQUIRY_KEY ""
  restart_both || put_back "a program did not restart"
  [ "$(answer none)" = 404 ] || fail "the CRM's entrance still seems to be open"
  say "Disconnected. The form now tells parents to call."
  exit 0
fi

say "Backing up the CRM"
crm-admin backup --dir "$CRM_BACKUPS" --keep 30 || fail "the CRM backup did not work. Nothing was changed"

say "Blocking the CRM's enquiry entrance from the internet"
cp "$CADDY" "$WORK/Caddyfile"
# Adds the line before every place that passes visitors on to the CRM, unless it is already just above.
awk -v block="$BLOCK" '
  /^[ \t]*reverse_proxy[ \t].*:3001([ \t{]|$)/ && previous !~ /respond \/api\/integrations\/\* 404/ {
    indent = $0; sub(/[^ \t].*/, "", indent); print indent block
  }
  { print; previous = $0 }
' "$WORK/Caddyfile" > "$WORK/Caddyfile.new"
grep -qF "$BLOCK" "$WORK/Caddyfile.new" || fail "the CRM's web address was not found in $CADDY. Nothing was changed"
ADDRESS="$(awk '/^[^ \t#}].*\{[ \t]*$/ { site = $1 } /reverse_proxy[ \t].*:3001([ \t{]|$)/ { print site; exit }' "$WORK/Caddyfile")"
ADDRESS="${ADDRESS#https://}"; ADDRESS="${ADDRESS%,}"
if ! cmp -s "$WORK/Caddyfile" "$WORK/Caddyfile.new"; then
  cat "$WORK/Caddyfile.new" > "$CADDY"
  if ! caddy validate --config "$CADDY" --adapter caddyfile > "$WORK/caddy.log" 2>&1 || ! systemctl reload caddy; then
    cat "$WORK/Caddyfile" > "$CADDY"
    systemctl reload caddy || true
    tail -n 5 "$WORK/caddy.log"
    fail "the web settings were refused, so the old ones are back. Nothing else was changed"
  fi
fi
# The CRM's own "not found" reply has text in it; the block's reply is empty. No key is set yet if this is the first time.
blocked() {
  local reply
  reply="$(curl -s -m 15 --resolve "$ADDRESS:443:127.0.0.1" -w '%{http_code}' -H 'Content-Type: application/json' -d '{}' "https://$ADDRESS$ENTRANCE" || true)"
  [ "$reply" = 404 ]
}
for _ in 1 2 3 4 5; do blocked && break; sleep 1; done
blocked || fail "the entrance could not be confirmed as blocked at https://$ADDRESS, so no key was added. The CRM is working as before"
curl -fsS -m 15 --resolve "$ADDRESS:443:127.0.0.1" -o /dev/null "https://$ADDRESS/health" || fail "https://$ADDRESS is not answering as before. Tell Claude now. No key was added"
ok "blocked at https://$ADDRESS, and the CRM still opens there"

say "Adding the key to both programs (the CRM restarts, for a few seconds)"
KEY="$(openssl rand -hex 32)"
put "$CRM_ENV" WEBSITE_ENQUIRY_KEY "$KEY"
put "$ENV_FILE" CRM_ENQUIRY_URL "$CRM$ENTRANCE"
put "$ENV_FILE" CRM_ENQUIRY_KEY "$KEY"
restart_both || put_back "a program did not restart"
[ "$(answer wrong)" = 401 ] || put_back "the CRM did not refuse a wrong key"
[ "$(answer "$KEY")" = 400 ] || put_back "the CRM did not accept the website's key"
blocked || put_back "the entrance is no longer blocked from the internet"
ok "the CRM accepts the website's key, refuses any other, and is closed to the internet"
say "Connected. No enquiry has been sent yet."
