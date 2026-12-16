#!/usr/bin/env bash
# Installs a new version of the website. deploy.ps1 runs this as the extramile-web user:
#   bash server-update.sh <package.tgz> <version>
#
# The new version is built beside the running one, against a copy of the content. If anything
# goes wrong before the switch, visitors notice nothing. If the new version does not start,
# the previous version and its content are put back.
. "$(dirname "$0")/common.sh"

PACKAGE="${1:?Usage: server-update.sh <package.tgz> <version>}"
VERSION="${2:?Give the version}"
[[ "$VERSION" =~ ^[0-9a-f]{7,40}$ ]] || fail "the version must be a commit number"
[ -f "$PACKAGE" ] || fail "package not found: $PACKAGE"
[ -f "$ENV_FILE" ] || fail "$ENV_FILE is missing. Run server-setup.sh first."
unset NODE_ENV

lock
RELEASE="$APP_ROOT/releases/$(date -u +%Y%m%d%H%M%S)-$VERSION"
WORK="$(mktemp -d "$DATA_DIR/.update-XXXXXX")"
PREVIOUS=""
SWITCHING=""
DONE=""

put_back() {
  printf '\nThe new version did not start. Putting the previous one back.\n' >&2
  service stop || true
  if [ -f "$WORK/before/website.db" ]; then
    rm -f "$DB" "$DB-wal" "$DB-shm"
    cp -p "$WORK/before/"website.db* "$DATA_DIR/"
  fi
  if [ -n "$PREVIOUS" ]; then
    ln -sfn "$PREVIOUS" "$APP_ROOT/current"
    service start || true
    if healthy; then echo "The previous version is running again." >&2; else echo "The previous version did not answer either. Visitors see the phone and WhatsApp page." >&2; fi
  else
    rm -f "$APP_ROOT/current"
  fi
}
finish() {
  local code=$?
  trap - EXIT
  set +e
  cd "$APP_ROOT"
  if [ -z "$DONE" ]; then
    [ -n "$SWITCHING" ] && put_back
    rm -rf "$RELEASE"
  fi
  rm -rf "$WORK"
  unlock
  exit "$code"
}
trap finish EXIT
trap 'exit 130' INT TERM HUP

[ -L "$APP_ROOT/current" ] && PREVIOUS="$(readlink "$APP_ROOT/current")"

say "Checking memory"
if [ -r /proc/meminfo ]; then
  FREE_MB="$(awk '/^(MemAvailable|MemFree):/ { if ($2 > most) most = $2 } END { print int(most / 1024) }' /proc/meminfo)"
  [ "$FREE_MB" -ge "$MIN_MEMORY_MB" ] || fail "only $FREE_MB MB free. Building needs $MIN_MEMORY_MB MB, and the CRM must not run short"
  ok "$FREE_MB MB free"
fi

say "Unpacking $VERSION"
mkdir -p "$RELEASE"
tar -xzf - -C "$RELEASE" < "$PACKAGE"
[ -f "$RELEASE/deploy/server-update.sh" ] || fail "the package is not the website"
cd "$RELEASE"
run() { nice -n 10 node --env-file="$ENV_FILE" "$@"; }

say "Installing"
nice -n 10 npm ci --include=dev --no-audit --no-fund --loglevel=error

if [ -f "$DB" ]; then
  say "Backing up"
  ok "$(node deploy/backup.mjs "$DB" "$MEDIA" "$BACKUPS")"
  node --input-type=module -e 'import { backup, DatabaseSync } from "node:sqlite"; const d = new DatabaseSync(process.argv[1], { readOnly: true }); await backup(d, process.argv[2]); d.close()' "$DB" "$WORK/website.db"
fi

say "Building (a few minutes; the current website keeps running)"
content() { run node_modules/payload/bin.js migrate && run node_modules/payload/bin.js run src/cms/setup.ts; }
(
  export DATABASE_URL="file:$WORK/website.db"
  # Joined with && because bash ignores "stop on error" here.
  content && run node_modules/next/dist/bin/next build
) > "$WORK/build.log" 2>&1 || { tail -n 40 "$WORK/build.log"; fail "the build did not work. Nothing has changed for visitors"; }
ok "built"

say "Checking for unfinished content"
CHECK=0
node scripts/check-release.mjs || CHECK=$?
if [ "$CHECK" -ne 0 ] && grep -qx 'SEARCH_ENGINES=allow' "$ENV_FILE"; then
  fail "the public website cannot go out with unfinished items. Nothing has changed for visitors"
fi

say "Switching over"
SWITCHING=yes
[ -z "$PREVIOUS" ] || service stop
if [ -f "$DB" ]; then mkdir "$WORK/before"; cp -p "$DB"* "$WORK/before/"; fi
content > "$WORK/content.log" 2>&1 || { tail -n 20 "$WORK/content.log"; fail "the content could not be updated"; }
ln -sfn "$RELEASE" "$APP_ROOT/current"
service start
healthy || fail "the new version did not answer"
DONE=yes
ok "version $VERSION is running"

# Keep this version and the two before it.
ls -1d "$APP_ROOT"/releases/*/ | sort | head -n -3 | while read -r old; do rm -rf "$old"; done
rm -f "$PACKAGE"
