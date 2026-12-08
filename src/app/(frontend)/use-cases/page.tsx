import type { Metadata } from "next";
import { UseCaseLibrary } from "@/components/hubs/UseCaseLibrary";
import { getUseCases } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Use cases",
  description: `${getUseCases().length} real-world journeys, step by step: the problem, the user flow and the products behind it.`,
  path: "/use-cases",
});

export default function UseCasesPage() {
  return <UseCaseLibrary />;
}
