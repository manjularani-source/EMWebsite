#!/usr/bin/env bash
# Sets up the website's email alerts. deploy.ps1 -SetupEmail runs this as root and passes three
# base64 lines through the connection: who is told, the sending Gmail account, and its app password.
#
# A test email is sent first. The settings are kept only if Gmail accepts it. The password is never shown.
. "$(dirname "$0")/common.sh"

[ "$(id -u)" -eq 0 ] || fail "run this as root"
[ -f "$ENV_FILE" ] || fail "$ENV_FILE is missing. Run server-setup.sh first."
healthy 3 || fail "the website is not answering. Nothing was changed"
CURRENT="$APP_ROOT/current"
AS_WEBSITE="${AS_WEBSITE-runuser -u $APP_USER --}"

line() { local text; IFS= read -r text || true; printf '%s' "$text" | tr -d '\r' | base64 -d; }
TO="$(line)"
USER_NAME="$(line)"
PASS="$(line)"
[[ "$TO" =~ ^[A-Za-z0-9@._,+-]+$ && "$USER_NAME" =~ ^[A-Za-z0-9@._+-]+$ ]] || fail "the email addresses did not arrive properly. Nothing was changed"
[[ "$PASS" =~ ^[a-z]{16}$ ]] || fail "the app password did not arrive properly. Nothing was changed"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cp "$ENV_FILE" "$WORK/before"
{
  grep -vE '^(ALERT_EMAIL_TO|SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASS)=' "$ENV_FILE" || true
  printf 'ALERT_EMAIL_TO=%s\nSMTP_HOST=smtp.gmail.com\nSMTP_PORT=465\nSMTP_USER=%s\nSMTP_PASS=%s\n' "$TO" "$USER_NAME" "$PASS"
} > "$WORK/after"

# Written into the same file, so its owner and permissions stay. The running website reads it only when it restarts.
cat "$WORK/after" > "$ENV_FILE"
put_back() { cat "$WORK/before" > "$ENV_FILE"; }

say "Sending a test email"
if ! (cd "$CURRENT" && $AS_WEBSITE node --env-file="$ENV_FILE" node_modules/payload/bin.js run scripts/test-alert.ts); then
  put_back
  fail "no test email was sent, so the earlier settings are back. The website was not touched"
fi

say "Switching alerts on (the website pauses for a few seconds)"
if ! { service stop && service start && healthy; }; then
  put_back
  service stop || true
  service start || true
  healthy || fail "the website is not answering, even with its earlier settings. Tell Claude now"
  fail "the website did not restart with the new settings, so the earlier ones are back and it is answering"
fi
say "Email alerts are on."
