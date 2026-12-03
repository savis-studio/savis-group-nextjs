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

1. **Videos**: product films, "Watch video" buttons, ▶ on product chips, "See X in action", "products behind it in short videos". Needs the mp4 and poster files (mockup blobs return 403). Add entries to `PRODUCT_FILMS`; the strip on /solutions then switches from the two company films to product films.
2. **Not yet compared**: case-study pages, home, services, customers, industries index, use-cases index, About and the other company pages, mobile and tablet widths.
3. **Group pages**: TrustCA (QTSP eIDAS 2.0) and Quantum PQC Lab banners; product-by-product comparison with the mockup.
4. **Small gaps**: header "Search Ctrl K" box; product overview card with image; product sticky bar items (Video, FAQ); "uc-mini" flow chips on related use cases; hero scene per use case (the pillar scene is used now).
5. **Decisions for the user**: keep or drop "All 114 products" on /solutions and the Key features / Implementation / FAQ blocks on product pages (the mockup has neither).
6. **Release**: commit, PR (check + audit), merge, backup, deploy only when the user says "gộp PR, sao lưu và deploy". Then write the memory note and re-run `npm run audit`.

## Other open items (older)

Careers collection, films on Trust Center / PQC Lab / About, 2 articles with several `<h1>` (fix in admin), MCP phases 2-3 and a production API key, publishing-guide update for MKT, memory note for MCP phase 1 and "keep TypeScript below 7".
