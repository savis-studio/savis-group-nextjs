import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PageShell } from "@/components/page/PageShell";
import { LibraryCta, LibraryTabs } from "@/components/resources/LibraryParts";
import { ReportRows } from "@/components/resources/ReportRows";
import { Section } from "@/components/ui";
import { getReports } from "@/lib/reports";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Reports and whitepapers",
  description: "SAVIS reports and whitepaper series on digital identity, AI security, post-quantum readiness, digital banking and trust services.",
  path: "/resources/reports",
});

export default async function ReportsPage() {
  // Built at request time: `next build` has no database, and a prerendered empty list would be served after a release.
  await connection();
  const reports = await getReports();
  // Until the first report is published, a visitor asks for a document through the contact form, as before.
  if (!reports.length) redirect("/contact");
  return (
    <PageShell
      path="/resources/reports"
      eyebrow="Resources"
      title="Reports"
      label="Reports"
      trail={[{ label: "Resources", href: "/resources" }]}
      lead="Reports and whitepaper series from SAVIS experts. Ask for a document and a SAVIS specialist will send it to you."
      cta={false}
    >
      <LibraryTabs current="reports" />
      <Section>
        <ReportRows reports={reports} />
      </Section>
      <LibraryCta title="Let’s talk about your project" text="Our experts can walk you through the findings for your organization." action="Contact sales" />
    </PageShell>
  );
}
