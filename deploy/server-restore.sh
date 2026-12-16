#!/usr/bin/env bash
# Puts back the website's content and photos from a backup. The CRM is not involved.
#   bash server-restore.sh                                lists the backups
#   bash server-restore.sh website-20261216....tgz        restores one
# The present content is backed up first, and comes back by itself if the restore fails.
. "$(dirname "$0")/common.sh"

if [ $# -eq 0 ]; then ls -1 "$BACKUPS" | grep '^website-' || echo "No backups yet."; exit 0; fi
NAME="$1"
[[ "$NAME" =~ ^website-[0-9]{17}\.tgz$ ]] || fail "give a backup's name, without a folder"
[ -f "$BACKUPS/$NAME" ] || fail "no backup called $NAME"
HERE="$(cd "$(dirname "$0")" && pwd)"

lock
WORK="$(mktemp -d "$DATA_DIR/.restore-XXXXXX")"
SWITCHING=""
DONE=""
finish() {
  local code=$?
  trap - EXIT
  set +e
  cd "$APP_ROOT"
  if [ -n "$SWITCHING" ] && [ -z "$DONE" ]; then
    printf '\nPutting the previous content back.\n' >&2
    service stop
    rm -rf "$DB" "$DB-wal" "$DB-shm" "$MEDIA"
    cp -p "$WORK/before/"website.db* "$DATA_DIR/"
    cp -Rp "$WORK/before/media" "$MEDIA"
    if [ -d "$WORK/before/next" ]; then rm -rf "$APP_ROOT/current/.next"; mv "$WORK/before/next" "$APP_ROOT/current/.next"; fi
    service start
    healthy && echo "The previous content is back." >&2
  fi
  rm -rf "$WORK"
  unlock
  exit "$code"
}
trap finish EXIT
trap 'exit 130' INT TERM HUP

say "Checking $NAME"
mkdir "$WORK/new" "$WORK/before"
tar -xzf - -C "$WORK/new" < "$BACKUPS/$NAME" || fail "this backup is damaged. Nothing was changed"
node --input-type=module -e 'import { DatabaseSync } from "node:sqlite"; const d = new DatabaseSync(process.argv[1]); const r = d.prepare("PRAGMA integrity_check").get().integrity_check; d.close(); if (r !== "ok") throw new Error(r)' "$WORK/new/website.db" || fail "this backup is damaged. Nothing was changed"

say "Backing up the present content"
ok "$(node "$HERE/backup.mjs" "$DB" "$MEDIA" "$BACKUPS" 31)"

say "Restoring"
service stop
mkdir -p "$MEDIA"
cp -p "$DB"* "$WORK/before/"
cp -Rp "$MEDIA" "$WORK/before/media"
SWITCHING=yes
rm -rf "$DB" "$DB-wal" "$DB-shm" "$MEDIA"
cp "$WORK/new/website.db" "$DB"
cp -R "$WORK/new/media" "$MEDIA"
# A backup from an older version may need its tables brought up to date.
cd "$APP_ROOT/current"
node --env-file="$ENV_FILE" node_modules/payload/bin.js migrate > "$WORK/migrate.log" 2>&1 || { tail -n 20 "$WORK/migrate.log"; fail "the backup does not fit this version"; }
# Built pages hold the newer content, so build them again from the restored content.
# Visitors see the phone and WhatsApp page meanwhile.
mv .next "$WORK/before/next"
nice -n 10 node --env-file="$ENV_FILE" node_modules/next/dist/bin/next build > "$WORK/build.log" 2>&1 || { tail -n 20 "$WORK/build.log"; fail "the pages could not be rebuilt"; }
service start
healthy || fail "the website did not answer"
DONE=yes
ok "restored from $NAME"
