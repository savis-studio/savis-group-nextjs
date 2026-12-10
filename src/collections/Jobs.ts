import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, Field } from "payload";
import { canManageJobs, isAdmin, publishedOrJobStaff } from "../access";
import { JOBS_TAG } from "../lib/cache-tags";
import { DEFAULT_WORKING_HOURS, JOB_TEAMS, JOB_TYPES, STANDARD_OFFERS } from "../lib/job-options";
import { validateSlug } from "../lib/slug";
import { auditChange, auditDelete } from "./audit";
import { fillSlug } from "./fill-slug";

const purge = (slug?: string, context?: Record<string, unknown>) => {
  if (context?.disableRevalidate) return;
  try {
    revalidateTag(JOBS_TAG, { expire: 0 });
    revalidatePath("/careers");
    if (slug) revalidatePath(`/careers/${slug}`);
  } catch {
    /* not inside a Next.js request (import script) */
  }
};
const afterChange: CollectionAfterChangeHook = ({ doc, previousDoc, context }) => {
  purge(doc.slug, context);
  if (previousDoc?.slug && previousDoc.slug !== doc.slug) purge(previousDoc.slug, context);
  return doc;
};
const afterDelete: CollectionAfterDeleteHook = ({ doc, context }) => { purge(doc?.slug, context); return doc; };

/** A list of short points, one per row. */
const pointList = (name: string, label: string, singular: string, description?: string, required = false): Field => ({
  name, label, type: "array", labels: { singular, plural: label }, required,
  admin: description ? { description } : undefined,
  fields: [{ name: "text", type: "textarea", required: true }],
});

/**
 * Open positions: the list on /careers and one page per job at /careers/<slug> (with JobPosting structured data for
 * Google for Jobs). A job is on the site while it is published and its closing date has not passed; set it back to
 * draft (or delete it) when the position is filled.
 */
export const Jobs: CollectionConfig = {
  slug: "jobs",
  labels: { singular: "Job", plural: "Jobs (Careers)" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "_status", "team", "hot", "postedAt", "validThrough"],
    description: "The open positions on /careers (Join the S-ers), each with its own page /careers/<slug>. Publish a job to show it; unpublish or delete it when it is filled.",
  },
  defaultSort: "order",
  // Recruiters (HR) manage jobs as editors do. Deleting stays with admins: a filled job is unpublished instead.
  access: { read: publishedOrJobStaff, readVersions: canManageJobs, create: canManageJobs, update: canManageJobs, delete: isAdmin },
  versions: { drafts: { validate: true }, maxPerDoc: 25 },
  defaultPopulate: { slug: true, title: true, _status: true },
  hooks: { afterChange: [afterChange, auditChange], afterDelete: [afterDelete, auditDelete] },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "slug", type: "text", required: true, unique: true, index: true,
      validate: (value: unknown) => (value ? validateSlug(value) : true),
      hooks: { beforeValidate: [fillSlug], beforeDuplicate: [() => ""] },
      admin: { description: "Address of the job page: /careers/<slug>. Leave empty to make it from the title when you save. Changing it later breaks shared links." },
    },
    {
      type: "row",
      fields: [
        { name: "team", type: "select", required: true, options: JOB_TEAMS.map((t) => ({ label: t.label, value: t.value })) },
        { name: "location", type: "text", required: true, defaultValue: "Hanoi, Vietnam (Duy Tan, Cau Giay)" },
        { name: "employmentType", label: "Type", type: "select", required: true, defaultValue: "FULL_TIME", options: JOB_TYPES.map((t) => ({ label: t.label, value: t.value })) },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "openings", type: "number", min: 1, defaultValue: 1, admin: { description: "Number of people wanted." } },
        { name: "salary", type: "text", defaultValue: "negotiable", admin: { description: "Shown as “Salary: …”. Empty hides it." } },
      ],
    },
    {
      name: "postedAt", label: "Posted", type: "date", required: true, defaultValue: () => new Date().toISOString(),
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly" }, description: "Shown on the job page and to Google." },
    },
    {
      name: "validThrough", label: "Closing date", type: "date",
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly" }, description: "Optional. After this day the job leaves the site by itself." },
    },
    { name: "order", type: "number", admin: { position: "sidebar", description: "Lower numbers show first within the team." } },
    { name: "hot", label: "HOT", type: "checkbox", defaultValue: false, admin: { position: "sidebar", description: "Adds a red HOT label to the job." } },
    { name: "summary", type: "textarea", required: true, admin: { description: "One or two sentences: under the title in the list, at the top of the job page and as its search description." } },
    pointList("responsibilities", "What you will do", "Point", undefined, true),
    pointList("requirements", "What you bring", "Point", undefined, true),
    pointList("offers", "What we offer", "Point", `Leave empty for the standard SAVIS package (${STANDARD_OFFERS.length} points: pay and bonuses, insurance, training, projects, culture).`),
    { name: "workingHours", type: "text", defaultValue: DEFAULT_WORKING_HOURS, admin: { description: "Empty hides the “Working hours” part." } },
  ],
};
