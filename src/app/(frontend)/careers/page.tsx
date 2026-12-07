import type { Metadata } from "next";
import DATA from "@/data/mockup/careers-sections.json";
import { CareersBody } from "@/components/careers/CareersBody";
import { PageShell } from "@/components/page/PageShell";
import { Button } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";

const PATH = "/careers";

export const metadata: Metadata = buildMetadata({
  title: "Careers",
  description: "Build the trust layer with the S-ers: work on technology that protects identities, signatures and payments for millions of people, from Hanoi and offices on four continents.",
  path: PATH,
});

export default function CareersPage() {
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
      <CareersBody />
    </PageShell>
  );
}
