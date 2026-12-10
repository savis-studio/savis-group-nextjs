import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Tech Bulletins now start on 3 November 2026 (BULLETINS_FROM in src/lib/insight-categories.ts), like the mockup.
// Same rule as fileArticle(): sourced news published from that day is a bulletin. Five of those items were first
// filed as Regulation (news with the topic "Regulation"); fileArticle() checks the sources before the topic, so they
// move too. Regulation rows are matched by slug so that an article written in the admin keeps its Category.
// Data only, the schema does not change. Running it twice changes nothing.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "insights" t SET "type" = 'bulletin', "cat" = NULL
    WHERE (t."type" = 'news' OR (t."type" = 'regulation' AND t."slug" IN ('poland-mobywatel-eudi-wallet-bill', 'australia-digital-duty-of-care-age-assurance', 'samoa-national-digital-id-policy-2026', 'radar-eu-digital-id-2026-11-09', 'radar-eu-digital-id-2026-11-08')))
    AND to_char(t."published_at" AT TIME ZONE 'UTC', 'YYYY-MM-DD') BETWEEN '2026-11-03' AND '2026-11-17'
    AND EXISTS (SELECT 1 FROM "insights_sources" s WHERE s."_parent_id" = t."id");
  UPDATE "_insights_v" t SET "version_type" = 'bulletin', "version_cat" = NULL
    WHERE (t."version_type" = 'news' OR (t."version_type" = 'regulation' AND t."version_slug" IN ('poland-mobywatel-eudi-wallet-bill', 'australia-digital-duty-of-care-age-assurance', 'samoa-national-digital-id-policy-2026', 'radar-eu-digital-id-2026-11-09', 'radar-eu-digital-id-2026-11-08')))
    AND to_char(t."version_published_at" AT TIME ZONE 'UTC', 'YYYY-MM-DD') BETWEEN '2026-11-03' AND '2026-11-17'
    AND EXISTS (SELECT 1 FROM "_insights_v_version_sources" s WHERE s."_parent_id" = t."id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // No-op: the earlier Category and Topic of those articles were not kept, and a bulletin is a valid article either way.
}
