#!/usr/bin/env bash
# Prepares the CRM's server for the website. deploy.ps1 -Setup runs this as root:
#   bash server-setup.sh test|live
#
# test: https://test.extramilepreschool.in, behind a password and hidden from search engines.
# live: https://extramilepreschool.in, open to everyone.
#
# Safe to run again. It never changes the CRM, its data, its settings or its web address.
. "$(dirname "$0")/common.sh"

MODE="${1:-}"
DOMAIN="extramilepreschool.in"
CADDY="/etc/caddy/Caddyfile"
SITE="/etc/caddy/extramile-website.caddy"
FALLBACK="/var/www/extramile-website"
HERE="$(cd "$(dirname "$0")" && pwd)"

[ "$(id -u)" -eq 0 ] || fail "run this as root"
case "$MODE" in
  test) ADDRESS="test.$DOMAIN" ;;
  live) ADDRESS="$DOMAIN" ;;
  *) fail "say test or live" ;;
esac
for tool in node npm caddy curl tar openssl visudo; do command -v "$tool" >/dev/null || fail "$tool is not installed"; done
[ -f "$CADDY" ] || fail "$CADDY is missing. Is this the CRM's server?"
curl -fsS -m 10 http://127.0.0.1:3001/health >/dev/null || fail "the CRM is not answering. Sort that out first"

say "Node.js"
# The CRM uses the same Node.js, so this script never updates it.
ok "$(node -v)"
node -e 'const [a, b, c] = process.versions.node.split(".").map(Number); process.exit(a > 24 || (a === 24 && (b > 22 || (b === 22 && c >= 3))) ? 0 : 1)' ||
  ok "NOTE: 24.22.3 or later is advised. Test the CRM on it before updating."

say "The website's own user and folders"
id "$APP_USER" >/dev/null 2>&1 || useradd --create-home --shell /bin/bash "$APP_USER"
install -d -m 750 -o "$APP_USER" -g "$APP_USER" "$APP_ROOT" "$APP_ROOT/releases" "$DATA_DIR" "$MEDIA" "$BACKUPS"
if [ -f "$HERE/key.pub" ]; then
  install -d -m 700 -o "$APP_USER" -g "$APP_USER" "/home/$APP_USER/.ssh"
  KEYS="/home/$APP_USER/.ssh/authorized_keys"
  touch "$KEYS"
  grep -qxF "$(tr -d '\r\n' < "$HERE/key.pub")" "$KEYS" || { tr -d '\r\n' < "$HERE/key.pub"; echo; } >> "$KEYS"
  chown "$APP_USER:$APP_USER" "$KEYS"
  chmod 600 "$KEYS"
fi
ok "$APP_USER, $APP_ROOT, $DATA_DIR"

say "Settings ($ENV_FILE)"
if [ ! -f "$ENV_FILE" ]; then
  ( umask 077; cat > "$ENV_FILE" <<SETTINGS
PAYLOAD_SECRET=$(openssl rand -hex 32)
SITE_URL=
SEARCH_ENGINES=
DATABASE_URL=file:$DB
MEDIA_DIR=$MEDIA
STATISTICS_ID=
ALLOW_FIRST_OWNER=
CRM_ENQUIRY_URL=
CRM_ENQUIRY_KEY=
ALERT_EMAIL_TO=
SMTP_HOST=
SMTP_PORT=465
SMTP_USER=
SMTP_PASS=
SETTINGS
  )
  ok "created, with a new secret that only this server knows"
fi
sed -i -e "s|^SITE_URL=.*|SITE_URL=https://$ADDRESS|" \
  -e "s|^SEARCH_ENGINES=.*|SEARCH_ENGINES=$([ "$MODE" = live ] && echo allow || true)|" "$ENV_FILE"
chown "root:$APP_USER" "$ENV_FILE"
chmod 640 "$ENV_FILE"

say "Background service"
cat > "/etc/systemd/system/$SERVICE.service" <<UNIT
[Unit]
Description=ExtraMile website
After=network.target

[Service]
User=$APP_USER
WorkingDirectory=$APP_ROOT/current
Environment=NODE_ENV=production
ExecStart=/usr/bin/node --env-file=$ENV_FILE node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port $PORT
Restart=always
RestartSec=5
UMask=0027
# The website can never use so much memory that the CRM suffers.
MemoryMax=1G
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$APP_ROOT $DATA_DIR
InaccessiblePaths=-/opt/extramile-crm -/var/lib/extramile

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable "$SERVICE" >/dev/null 2>&1
RULES="$(mktemp)"
echo "$APP_USER ALL=(root) NOPASSWD: /usr/bin/systemctl start $SERVICE, /usr/bin/systemctl stop $SERVICE, /usr/bin/systemctl status $SERVICE" > "$RULES"
visudo -cf "$RULES" >/dev/null || fail "the permission file is not valid"
install -m 440 "$RULES" "/etc/sudoers.d/$SERVICE"
rm -f "$RULES"
ok "starts with the server, and restarts if it stops"

say "Daily backup at 21:30 server time (keeps 30)"
cat > /etc/cron.d/extramile-website <<CRON
30 21 * * * $APP_USER [ -f $DB ] && /usr/bin/node $APP_ROOT/current/deploy/backup.mjs $DB $MEDIA $BACKUPS 30 >> $BACKUPS/backup.log 2>&1
CRON
chmod 644 /etc/cron.d/extramile-website

say "Web address: https://$ADDRESS"
install -d -m 755 "$FALLBACK"
install -m 644 "$HERE/fallback/index.html" "$FALLBACK/index.html"
LOCK=""
if [ "$MODE" = test ]; then
  PASSWORD="$(openssl rand -hex 5)"
  HASH="$(caddy hash-password --plaintext "$PASSWORD")"
  LOCK="	basic_auth {
		school $HASH
	}
"
fi
cp "$CADDY" "$CADDY.trying"
[ -f "$SITE" ] && cp "$SITE" "$SITE.before" || rm -f "$SITE.before"
cat > "$SITE" <<CADDYSITE
$ADDRESS {
	encode gzip
$LOCK	reverse_proxy 127.0.0.1:$PORT

	# Phone and WhatsApp details, if the website is ever not answering.
	handle_errors {
		@down expression {err.status_code} in [502, 503, 504]
		handle @down {
			root * $FALLBACK
			rewrite * /index.html
			file_server {
				status 503
			}
		}
	}
}
CADDYSITE
[ "$MODE" = test ] || cat >> "$SITE" <<CADDYSITE

www.$DOMAIN {
	redir https://$DOMAIN{uri} permanent
}
CADDYSITE
chmod 644 "$SITE"
grep -qxF "import $SITE" "$CADDY" || printf '\nimport %s\n' "$SITE" >> "$CADDY"
if ! caddy validate --config "$CADDY" --adapter caddyfile >/tmp/extramile-caddy.log 2>&1 || ! systemctl reload caddy; then
  cat "$CADDY.trying" > "$CADDY"
  if [ -f "$SITE.before" ]; then mv "$SITE.before" "$SITE"; else rm -f "$SITE"; fi
  systemctl reload caddy || true
  rm -f "$CADDY.trying"
  tail -n 5 /tmp/extramile-caddy.log
  fail "the web address settings were refused, so the old ones were put back. The CRM is not affected"
fi
[ -f "$CADDY.before-website" ] || cp "$CADDY.trying" "$CADDY.before-website"
rm -f "$CADDY.trying" "$SITE.before" /tmp/extramile-caddy.log

curl -fsS -m 10 http://127.0.0.1:3001/health >/dev/null || fail "the CRM has stopped answering. Check it now: systemctl status extramile-crm"
ok "the CRM is still answering"
say "Ready. Now run deploy.ps1 on the PC to install the website."
if [ "$MODE" = test ]; then
  echo "    Test site user name: school"
  echo "    Test site password:  $PASSWORD"
  echo "    Write it down: it is not shown again. Running this setup again makes a new one."
fi
