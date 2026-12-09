# SAVIS Group website

Next.js 16 + Payload 3 (Postgres on the VPS, SQLite locally), TypeScript 6. Deployed in Docker behind a Cloudflare Tunnel.
`DEPLOY.md` (Vietnamese) is the source of truth for servers, env vars, backups and releases. `docs/ROUTES.md` lists routes.

## Commands

| Command | What it does |
|---|---|
| `npm run lint` | `tsc --noEmit`. There is no unit test suite; this is the main fast check. |
| `npm run check` | `scripts/check-seo.ts` (SEO and route rules). Runs in CI. |
| `npm run check:styles` | `scripts/check-styles.ts`, needs Chrome (`CHROME_PATH` if not found). |
| `npm run audit` | `scripts/audit-site.ts`, crawls a running site. CI runs it as `audit` against local staging. |
| `npm run tokens` | Regenerates `src/styles/generated/` from `design-system/tokens.json`. |
| `PAYLOAD_SECRET=any npx next build` | Local production build. Without `PAYLOAD_SECRET` it fails with "required in production". |
| `npm run seed`, `import:*`, `link:reports`, `wording:cms` | `payload run` scripts for content. Not imported by the app, so knip must treat them as entry points. |

## Rules

- **`main` is protected.** Work on a branch and open a PR. Required checks: `check` and `audit`, branch up to date,
  squash merge only. Never push to `main`, never force push.
- **Do not merge or deploy on your own.** Merge, backup and deploy only when the user says so
  (usually "gộp PR, sao lưu và deploy"). Deploy is `./deploy.sh <7-char sha>` on the VPS, see `DEPLOY.md`.
- **Keep `typescript` below 7** (`~6.0.x`). Payload and Next are pinned to the Payload 3.94 line; bump Payload with npm, see the memory note.
- **Never print or commit secrets.** `.env*` stays out of git; `.env.example` holds names and comments only.
- **Mockup parity work:** compare against the *rendered* mockup, not its data files. The mockup rewrites text,
  card art and the article list at render time.
- Bundled content (`src/lib/content.ts`, `src/data/`) is used during `next build` (no database), when the CMS is empty and
  in local dev. In a production server a database read error for articles and reports is thrown (`src/lib/cms-fallback.ts`),
  so Next keeps serving the last good cached page and never caches the fallback. The header/footer catalog (`getCatalog`)
  still falls back to the bundled catalog, uncached. Reads fail fast behind a circuit breaker; `/healthz` checks the database.
- The user writes in Vietnamese. Code, comments and commit messages are in English.

## Layout

- `src/app/(frontend)/` pages, `src/collections/` and `src/blocks/` Payload schema, `src/lib/` helpers (HubSpot, Teams, RSS, sitemap),
  `src/data/` bundled content, `src/components/` UI, `src/styles/` CSS, `src/migrations/` database migrations.
- `scripts/` operator scripts, `design-system/` tokens, `public/` static files (films live in `films/`, gitignored, served at `/film/`).
- `src/payload-types.ts` is generated (`npm run generate:types`). Do not edit by hand.

## Dead code

`npx knip` reads `knip.json`. Scripts, seed and generated tokens are declared there, so what it reports is real.
Delete one item at a time and run `npm run lint` after each. The `ui/` barrel exports are the design system surface; leave them.
