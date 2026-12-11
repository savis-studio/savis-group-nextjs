# Content import queue

Source: artifact X6u87GU7WgLuNrTHdjdwMu (`news-feed.js` for news items; `index.html` for blog/insight articles)
Anchor pattern: `news-<slug>` -> `news.json` id = `<slug>`

Rules:

1. When a post is added to the mockup artifact, add it to "Waiting" right away, even if it is not ready to publish.
2. When it is imported, move the row to "Imported" and write the PR number.
3. A task to import a post must give the anchor id from this file, not a vague name such as "the Latin America post".

## Imported

| id (slug) | cat | iso | PR |
|-----------|-----|-----|----|
| peru-digital-identity-ecosystem | Country profile | 2026-12-07 | #75 (date fix only; the article was already live) |

Bulk imports of the dated news items are recorded in the memory note `bulletin-import-2026-12` (latest: 184 articles, PR #65).

## Waiting

| anchor in artifact | planned id | iso | Notes |
|--------------------|-----------|-----|-------|
| `news-latin-america-digital-trust-moment-brazil-peru-chile` | latin-america-digital-trust-moment-brazil-peru-chile | 2026-12-08 | Not in `news-feed.js` (read 11 Dec back to 3 Dec). Probably an insight article inside `index.html`; text still needed. |
| `news-peru-digital-dni-peru-pass-relying-parties` | peru-digital-dni-peru-pass-relying-parties | 2026-12-07/08 | Same as above. Not confirmed whether it is a second Peru article. |
| `news-quantum-safe-digital-identity-credentials-2035` | quantum-safe-digital-identity-credentials-2035 | 2026-12-09 | Same as above. |
| (anchor unknown) | (PQC kill switch) | 2026-12-10 | No id given and no match in `news-feed.js`. |
