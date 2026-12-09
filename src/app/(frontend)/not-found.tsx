import type { Metadata } from "next";
import { NotFoundContent } from "@/components/page/NotFoundContent";

// No robots here: Next adds `noindex` to every not-found response itself.
export const metadata: Metadata = { title: "Page not found" };

/** A page that calls notFound() (an unknown article or report). Unmatched URLs use app/global-not-found.tsx. */
export default function NotFound() {
  return <NotFoundContent />;
}
