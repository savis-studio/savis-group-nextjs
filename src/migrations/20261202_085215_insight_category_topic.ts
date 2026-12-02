import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "insights" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "public"."enum_insights_type";
  CREATE TYPE "public"."enum_insights_type" AS ENUM('news', 'press', 'insight', 'regulation', 'case-study', 'bulletin');
  ALTER TABLE "insights" ALTER COLUMN "type" SET DATA TYPE "public"."enum_insights_type" USING "type"::"public"."enum_insights_type";
  ALTER TABLE "_insights_v" ALTER COLUMN "version_type" SET DATA TYPE text;
  DROP TYPE "public"."enum__insights_v_version_type";
  CREATE TYPE "public"."enum__insights_v_version_type" AS ENUM('news', 'press', 'insight', 'regulation', 'case-study', 'bulletin');
  ALTER TABLE "_insights_v" ALTER COLUMN "version_type" SET DATA TYPE "public"."enum__insights_v_version_type" USING "version_type"::"public"."enum__insights_v_version_type";

  -- insights: Category and Topic of every article, published and draft
  UPDATE "insights" t SET "type" = 'bulletin', "cat" = NULL WHERE t."type" = 'news' AND to_char(t."published_at" AT TIME ZONE 'UTC', 'YYYY-MM-DD') >= '2026-11-18' AND EXISTS (SELECT 1 FROM "insights_sources" s WHERE s."_parent_id" = t."id");
  UPDATE "insights" SET "type" = 'regulation', "cat" = NULL WHERE "type" = 'news' AND "cat" = 'Regulation';
  UPDATE "insights" t SET "cat" = v.topic FROM (VALUES
('germany-bundid-email-2fa-automated-login-attack', 'Cybersecurity & Quantum-safe'),
('radar-eu-digital-id-2026-11-17', 'Digital identity & trust'),
('radar-anz-pacific-2026-11-17', 'Payments & Open Finance'),
('eurotunnel-ees-drive-in-biometric-kiosks-trial', 'Digital identity & trust'),
('romania-ro-wallet-launch-14-january-2027', 'Digital identity & trust'),
('radar-eu-digital-id-2026-11-15', 'Digital identity & trust'),
('poland-epuap-cyberattack-trusted-profile-november-2026', 'Cybersecurity & Quantum-safe'),
('radar-eu-digital-id-2026-11-13', 'Digital identity & trust'),
('nz-pos-digital-age-checks-cuscal-paymark', 'Digital identity & trust'),
('radar-eu-digital-id-2026-11-11', 'Digital identity & trust'),
('latvia-smart-id-eidas-high-remote-biometric-onboarding', 'Digital identity & trust'),
('australia-myid-opens-to-business', 'Digital government'),
('ato-accenture-digital-id-contract', 'Digital government'),
('radar-eu-digital-id-2026-11-09b', 'Digital identity & trust'),
('radar-eu-digital-id-2026-11-09a', 'Digital identity & trust'),
('png-sevispass-biometric-voter-registration', 'Digital government'),
('nz-nzbn-business-passport-govt-wallet', 'Digital identity & trust')
  ) AS v(slug, topic) WHERE t."type" = 'news' AND t."slug" = v.slug;
  UPDATE "insights" SET "cat" = 'Digital identity & trust' WHERE "type" = 'news' AND "cat" NOT IN ('Digital identity & trust', 'Digital government', 'Cybersecurity & Quantum-safe', 'Payments & Open Finance');
  UPDATE "insights" SET "type" = 'case-study', "cat" = NULL WHERE "type" = 'press' AND "cat" = 'Case study';
  UPDATE "insights" SET "cat" = 'Corporate' WHERE "type" = 'press' AND "cat" NOT IN ('Award', 'Partnership', 'Event', 'Corporate');
  UPDATE "insights" SET "cat" = NULL WHERE "type" = 'insight';

  -- _insights_v: Category and Topic of every article, current and earlier versions
  UPDATE "_insights_v" t SET "version_type" = 'bulletin', "version_cat" = NULL WHERE t."version_type" = 'news' AND to_char(t."version_published_at" AT TIME ZONE 'UTC', 'YYYY-MM-DD') >= '2026-11-18' AND EXISTS (SELECT 1 FROM "_insights_v_version_sources" s WHERE s."_parent_id" = t."id");
  UPDATE "_insights_v" SET "version_type" = 'regulation', "version_cat" = NULL WHERE "version_type" = 'news' AND "version_cat" = 'Regulation';
  UPDATE "_insights_v" t SET "version_cat" = v.topic FROM (VALUES
('germany-bundid-email-2fa-automated-login-attack', 'Cybersecurity & Quantum-safe'),
('radar-eu-digital-id-2026-11-17', 'Digital identity & trust'),
('radar-anz-pacific-2026-11-17', 'Payments & Open Finance'),
('eurotunnel-ees-drive-in-biometric-kiosks-trial', 'Digital identity & trust'),
('romania-ro-wallet-launch-14-january-2027', 'Digital identity & trust'),
('radar-eu-digital-id-2026-11-15', 'Digital identity & trust'),
('poland-epuap-cyberattack-trusted-profile-november-2026', 'Cybersecurity & Quantum-safe'),
('radar-eu-digital-id-2026-11-13', 'Digital identity & trust'),
('nz-pos-digital-age-checks-cuscal-paymark', 'Digital identity & trust'),
('radar-eu-digital-id-2026-11-11', 'Digital identity & trust'),
('latvia-smart-id-eidas-high-remote-biometric-onboarding', 'Digital identity & trust'),
('australia-myid-opens-to-business', 'Digital government'),
('ato-accenture-digital-id-contract', 'Digital government'),
('radar-eu-digital-id-2026-11-09b', 'Digital identity & trust'),
('radar-eu-digital-id-2026-11-09a', 'Digital identity & trust'),
('png-sevispass-biometric-voter-registration', 'Digital government'),
('nz-nzbn-business-passport-govt-wallet', 'Digital identity & trust')
  ) AS v(slug, topic) WHERE t."version_type" = 'news' AND t."version_slug" = v.slug;
  UPDATE "_insights_v" SET "version_cat" = 'Digital identity & trust' WHERE "version_type" = 'news' AND "version_cat" NOT IN ('Digital identity & trust', 'Digital government', 'Cybersecurity & Quantum-safe', 'Payments & Open Finance');
  UPDATE "_insights_v" SET "version_type" = 'case-study', "version_cat" = NULL WHERE "version_type" = 'press' AND "version_cat" = 'Case study';
  UPDATE "_insights_v" SET "version_cat" = 'Corporate' WHERE "version_type" = 'press' AND "version_cat" NOT IN ('Award', 'Partnership', 'Event', 'Corporate');
  UPDATE "_insights_v" SET "version_cat" = NULL WHERE "version_type" = 'insight';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // The old lists have no topic for Blog and no separate Regulation, Case Studies or Tech Bulletins: the labels are approximated.
  await db.execute(sql`
  UPDATE "insights" SET "cat" = 'Regulation', "type" = 'news' WHERE "type" = 'regulation';
  UPDATE "insights" SET "cat" = 'Industry news', "type" = 'news' WHERE "type" = 'bulletin';
  UPDATE "insights" SET "cat" = 'Case study', "type" = 'press' WHERE "type" = 'case-study';
  UPDATE "insights" SET "cat" = 'Industry news' WHERE "type" = 'news' AND "cat" IN ('Digital identity & trust', 'Digital government', 'Cybersecurity & Quantum-safe', 'Payments & Open Finance');
  UPDATE "insights" SET "cat" = 'Insight' WHERE "type" = 'insight' AND "cat" IS NULL;
  UPDATE "_insights_v" SET "version_cat" = 'Regulation', "version_type" = 'news' WHERE "version_type" = 'regulation';
  UPDATE "_insights_v" SET "version_cat" = 'Industry news', "version_type" = 'news' WHERE "version_type" = 'bulletin';
  UPDATE "_insights_v" SET "version_cat" = 'Case study', "version_type" = 'press' WHERE "version_type" = 'case-study';
  UPDATE "_insights_v" SET "version_cat" = 'Industry news' WHERE "version_type" = 'news' AND "version_cat" IN ('Digital identity & trust', 'Digital government', 'Cybersecurity & Quantum-safe', 'Payments & Open Finance');
  UPDATE "_insights_v" SET "version_cat" = 'Insight' WHERE "version_type" = 'insight' AND "version_cat" IS NULL;
   ALTER TABLE "insights" ALTER COLUMN "type" SET DATA TYPE text;
  DROP TYPE "public"."enum_insights_type";
  CREATE TYPE "public"."enum_insights_type" AS ENUM('insight', 'news', 'press');
  ALTER TABLE "insights" ALTER COLUMN "type" SET DATA TYPE "public"."enum_insights_type" USING "type"::"public"."enum_insights_type";
  ALTER TABLE "_insights_v" ALTER COLUMN "version_type" SET DATA TYPE text;
  DROP TYPE "public"."enum__insights_v_version_type";
  CREATE TYPE "public"."enum__insights_v_version_type" AS ENUM('insight', 'news', 'press');
  ALTER TABLE "_insights_v" ALTER COLUMN "version_type" SET DATA TYPE "public"."enum__insights_v_version_type" USING "version_type"::"public"."enum__insights_v_version_type";`)
}
