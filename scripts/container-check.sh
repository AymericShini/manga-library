#!/bin/sh
# Checks the production image with made-up settings: it runs without root,
# keeps its data when the container is replaced, refuses owner requests and
# takes sign-up requests only from its own origin.
# Usage: sh scripts/container-check.sh <image>
# Keep "settings" in step with the required settings in src/settings.ts.
set -eu

image="$1"
volume="manga-check-$$"
settings="-e DATABASE_PATH=/data/list.sqlite -e BACKUP_DIR=/data/backups -e HOST=0.0.0.0 -e PORT=3000 -e PUBLIC_ORIGIN=http://127.0.0.1:3000"

cleanup() {
  docker rm -f manga-check-a manga-check-b >/dev/null 2>&1 || true
  docker volume rm "$volume" >/dev/null 2>&1 || true
}
trap cleanup EXIT

fail() {
  echo "FAIL: $1" >&2
  exit 1
}

wait_for_health() {
  i=0
  until curl -fsS http://127.0.0.1:3000/health >/dev/null 2>&1; do
    i=$((i + 1))
    [ "$i" -lt 60 ] || fail "the app did not become healthy"
    sleep 1
  done
}

uid=$(docker run --rm "$image" id -u)
[ "$uid" != "0" ] || fail "the image runs as root"
echo "ok: runs as user $uid"

docker volume create "$volume" >/dev/null
# shellcheck disable=SC2086
docker run --rm -v "$volume:/data" $settings "$image" node dist/cli/db.js init

# shellcheck disable=SC2086
docker run -d --name manga-check-a -p 3000:3000 -v "$volume:/data" $settings "$image" >/dev/null
wait_for_health
echo "ok: the first container is healthy"
docker exec manga-check-a node -e 'const { DatabaseSync } = require("node:sqlite"); const db = new DatabaseSync("/data/list.sqlite"); db.exec("CREATE TABLE container_check (marker TEXT)"); db.prepare("INSERT INTO container_check VALUES (?)").run("kept");'

docker rm -f manga-check-a >/dev/null
# shellcheck disable=SC2086
docker run -d --name manga-check-b -p 3000:3000 -v "$volume:/data" $settings "$image" >/dev/null
wait_for_health
marker=$(docker exec manga-check-b node -e 'const { DatabaseSync } = require("node:sqlite"); const db = new DatabaseSync("/data/list.sqlite", { readOnly: true }); console.log(db.prepare("SELECT marker FROM container_check").get()?.marker ?? "missing");' 2>/dev/null || echo missing)
[ "$marker" = "kept" ] || fail "the data was not kept when the container was replaced"
echo "ok: a replaced container keeps the database"

owner=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/manage/anything)
[ "$owner" = "403" ] || fail "an owner request without a token was not refused ($owner)"
echo "ok: owner requests are refused"

public=$(curl -fsS http://127.0.0.1:3000/api/public/list)
[ "$public" = '{"manga":[]}' ] || fail "unexpected public list: $public"
curl -fsS -D - -o /dev/null http://127.0.0.1:3000/api/public/list | grep -qi '^cache-control: no-store' || fail "the public list may be cached"
echo "ok: the public list is empty and never cached"

sign_up() {
  curl -s -o /dev/null -w '%{http_code}' -X POST http://127.0.0.1:3000/api/sign-up     -H "Origin: $1" -H 'Content-Type: application/json'     --data '{"email":"check@example.com","displayName":"Check"}'
}
[ "$(sign_up http://127.0.0.1:3000)" = "202" ] || fail "a sign-up request from the app's own origin was not received"
[ "$(sign_up https://elsewhere.example)" = "403" ] || fail "a sign-up request from another origin was not refused"
echo "ok: sign-up requests are taken only from the app's own origin"

curl -fsS http://127.0.0.1:3000/ | grep -q '<div id="root">' || fail "the image does not serve the pages"
curl -fsS http://127.0.0.1:3000/sign-up | grep -q '<div id="root">' || fail "the image does not serve the sign-up page"
echo "ok: the pages are served"
