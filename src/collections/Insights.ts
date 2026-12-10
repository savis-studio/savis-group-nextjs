import { BlocksFeature, HeadingFeature, LinkFeature, UploadFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionBeforeChangeHook, CollectionConfig } from "payload";
import { hiddenFromRecruiters, isAdmin, isStaff, publishedOrStaff } from "../access";
import { insightBlocks } from "../blocks/insights";
import { INSIGHTS_TAG } from "../lib/cache-tags";
import { INSIGHT_SECTIONS, topicsOf, validateTopic } from "../lib/insight-categories";
import { dateFromLabel, vietnamToday } from "../lib/published-date";
import { validateSlug } from "../lib/slug";
import { checkBodyForMcp, draftOnlyForMcp, keepHtmlBlocks } from "../mcp";
import { auditChange, auditDelete } from "./audit";
import { fillSlug } from "./fill-slug";
import { notifyDraft } from "./notify-draft";

const purge = (slugs: Array<string | null | undefined>, context?: Record<string, unknown>) => {
  if (context?.disableRevalidate) return;
  try {
    revalidateTag(INSIGHTS_TAG, { expire: 0 });
    revalidatePath("/insights");
    revalidatePath("/");
    // The feed, the HTML site map and sitemap.xml list every article, so a new or edited one refreshes them too.
    for (const path of ["/insights/rss.xml", "/sitemap", "/sitemap.xml"]) revalidatePath(path);
    // The old slug too when it changed, so the old address stops serving the article at once.
    for (const slug of new Set(slugs)) if (slug) revalidatePath(`/insights/${slug}`);
  } catch {
    /* not inside a Next.js request (import script) */
  }
};
const afterChange: CollectionAfterChangeHook = ({ doc, previousDoc, context }) => { purge([doc.slug, previousDoc?.slug], context); return doc; };
const afterDelete: CollectionAfterDeleteHook = ({ doc, context }) => { purge([doc?.slug], context); };

/** New articles go to the top of the list; the editor can still set an order by hand. */
const placeFirst: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== "create" || data.order != null) return data;
  const first = await req.payload.find({ collection: "insights", sort: "order", limit: 1, depth: 0, req });
  return { ...data, order: (first.docs[0]?.order ?? 1) - 1 };
};

/**
 * A published article always has a date, so it sorts properly in the admin list (an empty date sorts first). The Date
 * label gives it when it names a day, a month or a year; otherwise it is the day of publication in Vietnam, stored at
 * 12:00 UTC like the date picker. Drafts are left alone.
 */
const fillPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const status = data._status ?? originalDoc?._status;
  const date = "publishedAt" in data ? data.publishedAt : originalDoc?.publishedAt;
  if (status !== "published" || date) return data;
  return { ...data, publishedAt: dateFromLabel(data.dateLabel ?? originalDoc?.dateLabel) ?? vietnamToday() };
};

/** A category without topics keeps no topic, so moving an article from News to Blog does not leave the old one behind. */
const clearTopic: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const category = data.type ?? originalDoc?.type;
  if (category && topicsOf(category).length === 0) return { ...data, cat: null };
  return data;
};

/** Insight articles, regulatory news and press. Body is rich text; diagrams are editor blocks. */
export const Insights: CollectionConfig = {
  slug: "insights",
  labels: { singular: "Article", plural: "Articles (Insights & News)" },
  admin: { hidden: hiddenFromRecruiters, useAsTitle: "title", defaultColumns: ["title", "_status", "type", "cat", "publishedAt"] },
  defaultSort: "-publishedAt",
  access: { read: publishedOrStaff, readVersions: isStaff, create: isStaff, update: isStaff, delete: isAdmin },
  // "Save draft" keeps work off the site until "Publish changes". Drafts are validated like published articles.
  versions: { drafts: { validate: true }, maxPerDoc: 25 },
  // What an internal link needs to know about the article it points at (not its whole body).
  defaultPopulate: { slug: true, title: true, _status: true },
  hooks: { beforeOperation: [draftOnlyForMcp], beforeChange: [keepHtmlBlocks, checkBodyForMcp, clearTopic, fillPublishedAt, placeFirst], afterChange: [afterChange, auditChange, notifyDraft], afterDelete: [afterDelete, auditDelete] },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "slug", type: "text", required: true, unique: true, index: true,
      // Empty passes here because the hook fills it before the article is saved.
      validate: (value: unknown) => (value ? validateSlug(value) : true),
      hooks: { beforeValidate: [fillSlug], beforeDuplicate: [() => ""] },
      admin: { description: "URL: /insights/<slug>. Leave empty to make it from the title when you save. Changing it later breaks existing links." },
    },
    {
      type: "row",
      fields: [
        {
          // No default: a pre-filled category put press releases on the Blog tab without anyone choosing it.
          name: "type", label: "Category", type: "select", required: true,
          options: INSIGHT_SECTIONS.map(({ label, value }) => ({ label, value })),
          admin: { description: "Where the article is listed on /insights: News, Press Releases, Blog, Regulation & Policy, Case Studies or Tech Bulletins." },
        },
        {
          name: "cat", label: "Topic", type: "text",
          validate: (value: unknown, { siblingData }: { siblingData: unknown }) => validateTopic(value, (siblingData as { type?: unknown }).type),
          admin: {
            components: { Field: "/components/admin/CategorySelect#CategorySelect" },
            // Only News and Press Releases have topics; the other categories show no field.
            condition: (data: { type?: unknown }) => topicsOf(data?.type).length > 0,
            description: "The label on the article's card. Its choices follow the Category.",
          },
        },
        { name: "publishedAt", label: "Published", type: "date", admin: { date: { pickerAppearance: "dayOnly" }, description: "Left empty on a published article, it is filled from the Date label, or with the day of publication." } },
        { name: "dateLabel", label: "Date label", type: "text", admin: { description: "Shown on cards when no exact date is known, e.g. “Mar 2026”." } },
      ],
    },
    { name: "summary", type: "textarea", required: true, admin: { description: "Card text and meta description (about 150 characters)." } },
    {
      name: "cover", label: "Cover image", type: "upload", relationTo: "media",
      filterOptions: { mimeType: { contains: "image" } },
      admin: { description: "Photo on cards and at the top of the article (landscape works best). Left empty, cards show an illustration." },
    },
    { name: "order", type: "number", admin: { position: "sidebar", description: "Lower numbers show first in lists such as “Keep reading”. Left empty, a new article goes to the top. The Insights page sorts by date instead." } },
    { name: "scene", type: "text", admin: { description: "Illustration key from the design (optional)." } },
    { name: "tags", type: "array", labels: { singular: "Tag", plural: "Tags" }, fields: [{ name: "tag", type: "text", required: true }] },
    {
      name: "sources", type: "array", labels: { singular: "Source", plural: "Sources" },
      fields: [{ name: "name", type: "text", required: true }, { name: "url", type: "text", required: true }],
    },
    {
      name: "body", type: "richText",
      // Only what the article page can show: no relationship nodes, images from Media, internal links to articles.
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((f) => !["relationship", "upload", "link", "heading"].includes(f.key)),
          // The page title is the only h1, so the editor offers h2 to h4.
          HeadingFeature({ enabledHeadingSizes: ["h2", "h3", "h4"] }),
          UploadFeature({ enabledCollections: ["media"] }),
          LinkFeature({ enabledCollections: ["insights"] }),
          BlocksFeature({ blocks: insightBlocks }),
        ],
      }),
    },
  ],
};
