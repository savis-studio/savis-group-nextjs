import type { Metadata } from "next";
import { SiteFrame } from "@/components/layout/SiteFrame";
import { NotFoundContent } from "@/components/page/NotFoundContent";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

/**
 * 404 for every URL no route matches, and for unknown slugs on routes with `dynamicParams = false` (products,
 * industries, ...). The app has two root layouts (frontend and Payload), so without this file Next shows its bare page.
 * Next renders it without any layout, so it brings the site frame itself. Enabled by `experimental.globalNotFound`.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  // No robots here: Next adds `noindex` to the response itself.
  title: `Page not found | ${SITE_NAME}`,
  icons: { icon: "/brand/savis-mark.png", apple: "/brand/savis-mark.png" },
};

export default function GlobalNotFound() {
  return (
    <SiteFrame>
      <NotFoundContent />
    </SiteFrame>
  );
}
