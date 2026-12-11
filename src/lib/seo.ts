import type { Metadata } from "next";
import { SALES_EMAIL, SITE_NAME, SITE_ORIGIN, SITE_TAGLINE, absoluteUrl } from "./site";

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;
/** Characters a page title may use before the " | SAVIS Group" suffix. */
export const TITLE_ROOM = TITLE_MAX - ` | ${SITE_NAME}`.length;

/** Shorten to a limit at a word boundary, with an ellipsis. */
export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6)).replace(/[\s,;:.–—-]+$/, "") + "…";
}

export interface PageMeta {
  /** Page title without the site name; the layout template appends "| SAVIS Group". */
  title: string;
  description: string;
  /** Site path, for example "/products/trustpass". Becomes the canonical URL. */
  path: string;
  type?: "website" | "article";
  /** ISO date; sets article:published_time for articles. */
  published?: string;
  /** Social sharing picture (a site path or URL). */
  image?: { url: string; alt: string };
  /** Leave the page out of search results. */
  noindex?: boolean;
}

/** Social card for every page without a picture of its own (1200 x 630, the site tagline on the brand gradient). */
export const DEFAULT_OG_IMAGE = { url: "/brand/og-default.png", width: 1200, height: 630, alt: `${SITE_NAME} - ${SITE_TAGLINE}` };

/**
 * Metadata for one page. The title is limited so that "title | SAVIS Group" fits 60 characters, the description 160.
 * Open Graph image: the page's own picture, else the default card. It is always set here, because a page's
 * `openGraph` replaces the layout's as a whole.
 */
export function buildMetadata({ title, description, path, type = "website", published, noindex, image }: PageMeta): Metadata {
  const suffix = ` | ${SITE_NAME}`;
  const t = clip(title, TITLE_MAX - suffix.length);
  const d = clip(description, DESCRIPTION_MAX);
  const url = absoluteUrl(path);
  const og = image ? { url: absoluteUrl(image.url), alt: image.alt } : { ...DEFAULT_OG_IMAGE, url: absoluteUrl(DEFAULT_OG_IMAGE.url) };
  return {
    title: t,
    description: d,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title: `${t}${suffix}`,
      description: d,
      locale: "en_US",
      ...(type === "article" && published ? { publishedTime: published } : {}),
      images: [og],
    },
    twitter: { card: "summary_large_image", title: `${t}${suffix}`, description: d, images: [og.url] },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

/* ---------- JSON-LD builders (schema.org) ---------- */

type Json = Record<string, unknown>;

/**
 * The organisation as author or publisher, written out in full: the Organization node itself is only on the home page,
 * and a bare `@id` reference is not resolved across pages.
 */
const orgRef = (): Json => ({ "@type": "Organization", "@id": `${SITE_ORIGIN}/#organization`, name: SITE_NAME, url: SITE_ORIGIN, logo: absoluteUrl("/brand/savis-mark.png") });

export const organizationLd = (): Json => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#organization`,
  name: SITE_NAME,
  url: SITE_ORIGIN,
  slogan: SITE_TAGLINE,
  foundingDate: "2004-11-04",
  logo: absoluteUrl("/brand/savis-mark.png"),
  sameAs: [
    "https://www.linkedin.com/company/savis-technology-group/",
    "https://www.facebook.com/savisgroup1",
    "https://www.pkic.org/members/savis/",
  ],
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: SALES_EMAIL }],
});

export const websiteLd = (): Json => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_ORIGIN}/#website`,
  url: SITE_ORIGIN,
  name: SITE_NAME,
  publisher: { "@id": `${SITE_ORIGIN}/#organization` },
});

export interface BreadcrumbItem { name: string; path: string }

/**
 * Items run from the first level below Home to the current page; Home is added here. A crumb that points at a section
 * of another page (`/insights#news`) is left out: search engines drop the fragment, so it would repeat the crumb before
 * it. The visible breadcrumb keeps it.
 */
export const breadcrumbLd = (items: BreadcrumbItem[]): Json => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items.filter((it, i) => i === items.length - 1 || !it.path.includes("#"))].map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: absoluteUrl(it.path),
  })),
});

/** Article types that are news reports (News, Regulation & Policy, Tech Bulletins); the rest are plain articles. */
const NEWS_TYPES = ["news", "regulation", "bulletin"];

export const articleLd = (a: {
  title: string; description: string; path: string; published?: string;
  /** Category of the article (the CMS `type`); news kinds get the NewsArticle type. */
  type?: string;
  /** ISO date of the last edit. */
  modified?: string;
  /** Absolute or site-relative picture. */
  image?: string;
  keywords?: string[];
}): Json => ({
  "@context": "https://schema.org",
  "@type": a.type && NEWS_TYPES.includes(a.type) ? "NewsArticle" : "Article",
  headline: clip(a.title, 110),
  description: clip(a.description, DESCRIPTION_MAX),
  mainEntityOfPage: absoluteUrl(a.path),
  ...(a.published ? { datePublished: a.published, dateModified: a.modified ?? a.published } : {}),
  ...(a.image ? { image: [absoluteUrl(a.image)] } : {}),
  ...(a.keywords?.length ? { keywords: a.keywords.join(", ") } : {}),
  inLanguage: "en",
  author: orgRef(),
  publisher: orgRef(),
});

export const softwareLd = (p: { name: string; description: string; path: string; category?: string }): Json => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: p.name,
  description: clip(p.description, DESCRIPTION_MAX),
  url: absoluteUrl(p.path),
  applicationCategory: p.category ?? "SecurityApplication",
  publisher: orgRef(),
});

/**
 * A job for Google for Jobs. The description is the job's text as HTML (Google asks for the full description);
 * `validThrough` ends the listing on its closing day.
 */
export const jobPostingLd = (j: {
  title: string; descriptionHtml: string; path: string; datePosted: string; validThrough?: string;
  employmentType: string; openings: number;
  /** A full street address, or only a place name. */
  address: { streetAddress?: string; addressLocality: string; addressCountry?: string };
}): Json => ({
  "@context": "https://schema.org",
  "@type": "JobPosting",
  title: j.title,
  description: j.descriptionHtml,
  identifier: { "@type": "PropertyValue", name: SITE_NAME, value: j.path.split("/").pop() },
  datePosted: j.datePosted.slice(0, 10),
  ...(j.validThrough ? { validThrough: `${j.validThrough.slice(0, 10)}T23:59:59+07:00` } : {}),
  employmentType: j.employmentType,
  totalJobOpenings: j.openings,
  hiringOrganization: { "@type": "Organization", name: SITE_NAME, sameAs: SITE_ORIGIN, logo: absoluteUrl("/brand/savis-mark.png") },
  jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", ...j.address } },
  directApply: false,
  url: absoluteUrl(j.path),
});
