import type { Metadata } from "next";
import { CaseLibrary } from "@/components/hubs/CaseLibrary";
import { getCases } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Customers",
  description: `${getCases().length} customer stories: national trust infrastructure, bank CAs, remote signing, eKYC, open banking and digital government delivered by SAVIS.`,
  path: "/customers",
});

export default function CustomersPage() {
  return <CaseLibrary />;
}
