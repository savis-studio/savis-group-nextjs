#!/usr/bin/env bash
# Deploys one image tag on the VPS: back up, pull, migrate, import new articles, restart, warm up.
# Usage:   ./deploy.sh <git-sha>                  (the 7-character tag GitHub Actions pushed to GHCR)
#          ./deploy.sh <git-sha> --skip-import    does not import the bundled articles
#          UPDATE=press ./deploy.sh <git-sha>     also overwrites those articles (see DEPLOY.md)
# Rollback: ./deploy.sh "$(cat .deploy-previous)" --skip-import   (code only; see DEPLOY.md if a migration must be undone)
set -euo pipefail
cd "$(dirname "$0")"

USAGE="usage: ./deploy.sh <git-sha> [--skip-import]"
TAG="${1:?$USAGE}"
[[ "$TAG" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "Invalid tag: $TAG" >&2; exit 1; }
# The article import only creates bundled articles that the CMS does not have yet, so it runs on every deploy.
# --import-articles is still accepted (it was the opt-in before).
IMPORT=1
if (( $# == 2 )) && [[ "$2" == "--skip-import" ]]; then
  IMPORT=0
elif (( $# == 2 )) && [[ "$2" == "--import-articles" ]]; then
  IMPORT=1
elif (( $# > 1 )); then
  echo "$USAGE" >&2
  exit 1
fi
[[ -f .env ]] || { echo ".env is missing. Copy .env.example and fill it in." >&2; exit 1; }

CURRENT="$(cat .deploy-current 2>/dev/null || true)"
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p backups

set_tag() {
  if grep -q '^SAVIS_IMAGE_TAG=' .env; then
    sed -i "s|^SAVIS_IMAGE_TAG=.*|SAVIS_IMAGE_TAG=$1|" .env
  else
    printf '\nSAVIS_IMAGE_TAG=%s\n' "$1" >> .env
  fi
}

wait_healthy() { # service, seconds
  local service="$1" limit="$2" waited=0 state
  while (( waited < limit )); do
    state="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$(docker compose ps -q "$service")" 2>/dev/null || true)"
    [[ "$state" == "healthy" || "$state" == "running" ]] && return 0
    sleep 3; waited=$((waited + 3))
  done
  echo "$service did not become healthy within ${limit}s" >&2
  return 1
}

# 1. Back up the database before anything changes (skipped on the very first deploy).
if [[ -n "$(docker compose ps -q postgres 2>/dev/null)" ]]; then
  echo "Backing up the database..."
  docker compose exec -T postgres pg_dump -U savis -Fc savis > "backups/pre-${TAG}-${STAMP}.dump"
fi

# 2. Pull the new images.
set_tag "$TAG"
docker compose pull app tools cloudflared postgres

# 3. Database up, then migrate.
docker compose up -d postgres
wait_healthy postgres 90
echo "Running migrations..."
docker compose run --rm tools npx payload migrate

# New articles go in before the new version starts, so it never keeps a "page not found" for one of them.
IMPORT_FAILED=0
if (( IMPORT )); then
  echo "Importing articles..."
  if ! docker compose run --rm -e UPDATE="${UPDATE:-}" tools npm run import:insights; then
    IMPORT_FAILED=1
    echo "The article import reported an error. The new version still starts." >&2
  fi
fi

# 4. Start the new version.
docker compose up -d app cloudflared
if ! wait_healthy app 120; then
  echo "The new version is not healthy (/healthz: can it read the database?). Roll back with: ./deploy.sh ${CURRENT:-<previous-tag>} --skip-import" >&2
  exit 1
fi

# 5. Warm up. The image was built without a database, so every prerendered page holds bundled data until its first
# refresh. Request the pages most visitors and crawlers see (the menus come with any page) twice: the first request
# starts the refresh, the second checks it. Then touch each article in sitemap.xml once. A failure here only warns.
echo "Warming up..."
if ! docker compose exec -T app node --input-type=module - <<'JS'
const base = "http://127.0.0.1:3000";
const key = ["/", "/insights", "/search-index", "/sitemap.xml", "/sitemap", "/resources", "/customers", "/insights/rss.xml"];
const hit = async (p) => {
  try {
    const r = await fetch(base + p, { redirect: "manual", signal: AbortSignal.timeout(30000) });
    await r.arrayBuffer();
    return r.status;
  } catch {
    return 0;
  }
};
for (const p of key) await hit(p);
await new Promise((r) => setTimeout(r, 5000));
const failed = [];
for (const p of key) {
  const status = await hit(p);
  if (status === 0 || status >= 500) failed.push(`${p} (${status || "no answer"})`);
}
const xml = await fetch(base + "/sitemap.xml").then((r) => r.text()).catch(() => "");
const articles = [...xml.matchAll(/<loc>[^<]*?(\/insights\/[^<]+)<\/loc>/g)].map((m) => m[1]);
for (const p of articles) await hit(p);
console.log(`Warmed ${key.length} pages twice and ${articles.length} articles once.`);
if (failed.length) {
  console.error(`Failed: ${failed.join(", ")}`);
  process.exit(1);
}
JS
then
  echo "The warm-up reported errors. Check the site and: docker compose logs app --tail=100" >&2
fi

# 6. Record what runs now and what to roll back to.
[[ -n "$CURRENT" && "$CURRENT" != "$TAG" ]] && echo "$CURRENT" > .deploy-previous
echo "$TAG" > .deploy-current

# 7. Housekeeping: keep the last 14 backups. Of the SAVIS images keep the newest KEEP_IMAGES tags (default 3) and the
#    running and previous ones; older tags are still in GHCR, so an older rollback pulls its tag again. Each deploy
#    adds about 0.7 GB and `docker image prune` alone removes only untagged images (on 10 December 2026, 118 old tags
#    held 37 GB). Cleaning never fails the deploy.
ls -1t backups/*.dump 2>/dev/null | tail -n +15 | xargs -r rm --
KEEP_IMAGES="${KEEP_IMAGES:-3}"
PREVIOUS="$(cat .deploy-previous 2>/dev/null || true)"
for repo in ghcr.io/savis-studio/savis-app ghcr.io/savis-studio/savis-tools; do
  docker images "$repo" --format '{{.CreatedAt}}|{{.Tag}}' | sort -r | cut -d'|' -f2 | tail -n +"$((KEEP_IMAGES + 1))" |
    while read -r old; do
      [[ -z "$old" || "$old" == "$TAG" || "$old" == "$PREVIOUS" ]] && continue
      docker rmi "$repo:$old" >/dev/null 2>&1 || echo "Could not remove $repo:$old (still in use?)" >&2
    done
done
docker image prune -f >/dev/null

echo "Deployed ${TAG}."
if (( IMPORT_FAILED )); then
  echo "Check the import messages above, then run: docker compose run --rm tools npm run import:insights" >&2
  exit 1
fi
