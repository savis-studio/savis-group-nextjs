# UI parity with the mockup: status (2026-12-03)

Branch `feat/pillar-group-pages` (from main `51b549a`). Nothing is committed or pushed yet. `tsc` and `scripts/check-seo.ts` pass.
Reference: mockup artifact X6u87GU7WgLuNrTHdjdwMu. Compare section by section against the rendered mockup, not its data (see the mockup-render-rules memory).

## Done on this branch

- **27 product-group pages** `/solutions/<pillar>/<group>`: hero, products, architecture graph, implementation, use cases, case studies, industries. Menu, breadcrumbs, `#grp-` hashes, sitemap.xml and /sitemap use the new paths. `check-seo` asserts every group sits under the right pillar.
- **Pillar pages**: group cards (icon, linked name, product chips), "Videos" jump item, video section with a "coming soon" fallback, 3D hero scene, pill jump bar, "N steps" labels on challenge cards.
- **`/solutions`**: 3D pillar card art, challenge tabs with icons, "Services that deliver it", "Need a team" banner, video strip, 10 solution packages with industry filter (also on /services and /industries/<id>), no hero lead.
- **Journey bar** "Your next step" on solutions, pillar, group, product, industry, use case, services and customers pages (`src/lib/journey-bar.ts`).
- **Use-case pages**: phone-screen demo, graphic logical architecture, network-zone diagram, mockup headings, two-column problem block, no closing CTA band.
- **Product pages**: graphic architecture, device renders in hero, details gallery and TrustPass table, bank-integration diagram on 16 products, "How it works" demo, case studies moved after "Run it your way".
- **Video frame**: `PRODUCT_FILMS` in `src/data/films.ts` (empty), `FilmGrid`, `VideoDialog` accepts a film object.

## Files changed

Edited: `scripts/check-seo.ts`, `src/app/(frontend)/{layout,sitemap,services,solutions}/…`, `industries/[id]`, `products/[slug]` (+ `datasheet`), `solutions/[pillar]`, `use-cases/[id]`, `src/components/{layout/SolutionsMenu,page/PageShell,resources/VideoDialog,solutions/ChallengePicker}.tsx`, `src/data/films.ts`, `src/lib/{routes,sitemap-routes}.ts`, `src/styles/solutions.css`.

New: `solutions/[pillar]/[group]/page.tsx`; components `JourneyBar, FilmGrid, GroupIcon, HeroDevice, Packs, SolutionPacks, ProductVisual, UxDemo, ZoneGraph`; data `group-paths, packs, pillar-scenes, challenge-ui, product-tables, bank-pages, ux-icons`; lib `journey-bar, uc-arch, ux-screens`; styles `scenes.css, arch.css, devices.css`.

## Not done

1. **Videos**: done in code. 114 product films: posters in git (`public/images/video`), mp4 in `films/` (gitignored, 208 MB), served by `/film/<slug>.mp4`; on the VPS they sit in `~/savis/films` (bind mount, see DEPLOY.md, not in `backup.sh`). Left: copy `films/` to the VPS with the rsync command in DEPLOY.md before or after the deploy; keep a source copy outside the VPS; `film-trust.mp4` and `film-pqclab.mp4` are in `films/` but not yet placed on Trust Center / PQC Lab; the home and About films use `films/savis-group-2030.mp4` (old `public/video/savis-story.mp4` is now unused); use-case cards still lack the poster + "Film" badge.
2. **Not yet compared**: case-study pages, home, services, customers, industries index, use-cases index, About and the other company pages, mobile and tablet widths.
3. **Group pages**: TrustCA (QTSP eIDAS 2.0) and Quantum PQC Lab banners; product-by-product comparison with the mockup.
4. **Small gaps**: done on branch `savis-studio/ui-small-gaps` (Search Ctrl K box, overview card image, sticky bar with Video link, uc-mini chips on related use cases). Left: hero scene per use case (the mockup only has a thumbnail grid in the /use-cases index hero; the pillar scene is used now).
5. **Decided (2026-12-03)**: the latest mockup keeps Key features, Implementation and FAQ on product pages (its action bar links to Features and FAQ), so they stay. Its "Browse all N products" block is removed at render time, so "All 114 products" is gone from /solutions.
6. **Release**: commit, PR (check + audit), merge, backup, deploy only when the user says "gộp PR, sao lưu và deploy". Then write the memory note and re-run `npm run audit`.

## Other open items (older)

Careers collection, films on Trust Center / PQC Lab / About, 2 articles with several `<h1>` (fix in admin), MCP phases 2-3 and a production API key, publishing-guide update for MKT, memory note for MCP phase 1 and "keep TypeScript below 7".
