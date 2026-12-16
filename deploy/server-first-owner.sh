#!/usr/bin/env bash
# Opens sign-up on the website until the first owner account exists, then closes it.
# deploy.ps1 -FirstOwner runs this as root. It closes after 15 minutes whatever happens.
. "$(dirname "$0")/common.sh"
WAIT_SECONDS="${WAIT_SECONDS:-900}"

[ "$(id -u)" -eq 0 ] || fail "run this as root"
[ -f "$ENV_FILE" ] || fail "$ENV_FILE is missing. Run server-setup.sh first."
healthy 5 || fail "the website is not answering"
owner_exists() { curl -fsS -m 10 "http://127.0.0.1:$PORT/cms-api/users/init" 2>/dev/null | grep -q '"initialized":true'; }
! owner_exists || fail "the owner account already exists. The owner adds everyone else in /admin, under People"
grep -q '^ALLOW_FIRST_OWNER=' "$ENV_FILE" || echo "ALLOW_FIRST_OWNER=" >> "$ENV_FILE"

close() {
  trap - EXIT
  set +e
  sed -i 's/^ALLOW_FIRST_OWNER=.*/ALLOW_FIRST_OWNER=/' "$ENV_FILE"
  service stop
  service start
  if healthy; then say "Sign-up is closed again."; else say "Sign-up is closed, but the website is not answering. Tell Claude."; fi
}
trap close EXIT
trap 'exit 130' INT TERM HUP PIPE

sed -i 's/^ALLOW_FIRST_OWNER=.*/ALLOW_FIRST_OWNER=true/' "$ENV_FILE"
service stop
service start
healthy || fail "the website did not restart"
say "Sign-up is open for $((WAIT_SECONDS / 60)) minutes."
ok "Open $(sed -n 's/^SITE_URL=//p' "$ENV_FILE")/admin and create your account."
ok "Leave this window open. It finishes by itself."

END=$((SECONDS + WAIT_SECONDS))
until owner_exists; do
  [ "$SECONDS" -lt "$END" ] || fail "no account was created in time. Run this again when you are ready"
  sleep 2
done
say "Your owner account is ready."
