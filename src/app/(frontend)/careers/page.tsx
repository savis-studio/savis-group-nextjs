import type { Metadata } from "next";
import DATA from "@/data/mockup/careers-sections.json";
import { CareersBody } from "@/components/careers/CareersBody";
import { openRolesLink, renderOpenRoles } from "@/components/careers/open-roles";
import { PageShell } from "@/components/page/PageShell";
import { Button } from "@/components/ui";
import { getJobs } from "@/lib/jobs";
import { buildMetadata } from "@/lib/seo";

const PATH = "/careers";

// New or changed jobs also purge this page (collections/Jobs.ts); this is the safety net.
export const revalidate = 60;

const OPEN_ROLES = /<section class="sv-section jb-sec" id="open-roles">/;
const ROLES_LINK = /<p class="muted"[^>]*>Open roles: <a href="#open-roles"[^<]*<\/a><\/p>/;

/** The page body: the mockup sections, with the open positions taken from the CMS (the mockup's own list while it cannot be read). */
function sections(jobs: Awaited<ReturnType<typeof getJobs>>): string {
  if (!jobs) return DATA.sections.join("\n");
  return DATA.sections
    .map((s) => (OPEN_ROLES.test(s) ? renderOpenRoles(jobs) : s.replace(ROLES_LINK, openRolesLink(jobs.length))))
    .join("\n");
}

export const metadata: Metadata = buildMetadata({
  title: "Careers",
  description: "Build the trust layer with the S-ers: work on technology that protects identities, signatures and payments for millions of people, from Hanoi and offices on four continents.",
  path: PATH,
});

export default async function CareersPage() {
  const jobs = await getJobs();
  return (
    <PageShell
      path={PATH}
      aside={<div className="sv-scene-hero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: DATA.hero }} />}
      eyebrow="Careers"
      title="Build the trust layer with the S-ers."
      label="Careers"
      lead="Work on technology that protects identities, signatures and payments for millions of people, from Hanoi and offices on four continents."
      actions={
        <Button href="#open-roles" onBand>View open roles</Button>
      }
      cta={false}
    >
      <CareersBody html={sections(jobs)} />
    </PageShell>
  );
}
