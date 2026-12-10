/**
 * Open positions: the jobs published in the CMS whose closing date has not passed, listed on /careers and each shown at
 * /careers/<slug>. While the CMS cannot be read (during `next build`, and in local development without a database) the
 * readers return null and /careers keeps the mockup's own list, which opens each role in place: it links to no job page,
 * since those exist only for jobs in the CMS. An empty CMS means no open positions. In a production server a read error is thrown so the last
 * good page stays (see cms-fallback.ts).
 */
import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import type { Job } from "@/payload-types";
import { JOBS_TAG } from "./cache-tags";
import { fallBackOrThrow, isBuilding as building, withDatabase } from "./cms-fallback";
import { JOB_TEAMS, JOB_TYPES, isOpen, type JobTeam, type JobType } from "./job-options";
import type { JobFields } from "./mockup-jobs";

export interface JobPost {
  slug: string;
  title: string;
  team: JobTeam;
  teamLabel: string;
  hot: boolean;
  location: string;
  type: JobType;
  typeLabel: string;
  openings: number;
  salary?: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  /** Empty: the standard package. */
  offers: string[];
  workingHours?: string;
  /** ISO dates. Missing only for the mockup's stand-in roles. */
  postedAt?: string;
  validThrough?: string;
  updatedAt?: string;
}

const texts = (rows: Array<{ text: string }> | null | undefined): string[] => (rows ?? []).map((r) => r.text);

function toPost(d: JobFields & Partial<Pick<Job, "postedAt" | "validThrough" | "updatedAt">>): JobPost {
  const team = JOB_TEAMS.find((t) => t.value === d.team) ?? JOB_TEAMS[0];
  const type = JOB_TYPES.find((t) => t.value === d.employmentType) ?? JOB_TYPES[0];
  return {
    slug: d.slug,
    title: d.title,
    team: team.value,
    teamLabel: team.label,
    hot: !!d.hot,
    location: d.location,
    type: type.value,
    typeLabel: type.label,
    openings: d.openings ?? 1,
    salary: d.salary?.trim() || undefined,
    summary: d.summary,
    responsibilities: texts(d.responsibilities),
    requirements: texts(d.requirements),
    offers: texts(d.offers),
    workingHours: d.workingHours?.trim() || undefined,
    postedAt: d.postedAt ?? undefined,
    validThrough: d.validThrough ?? undefined,
    updatedAt: d.updatedAt ?? undefined,
  };
}

/** Every published job, closed ones included (the cache cannot know the day it is read). Throws when the database is unreachable. */
const readJobs = unstable_cache(
  (): Promise<JobPost[]> =>
    withDatabase(async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: "jobs",
        where: { _status: { equals: "published" } },
        sort: ["order", "title"],
        depth: 0,
        pagination: false,
      });
      return res.docs.map(toPost);
    }),
  ["job-list"],
  { tags: [JOBS_TAG], revalidate: 60 },
);

/** Open positions in page order, or null when the CMS cannot be read (see above). */
export async function getJobs(): Promise<JobPost[] | null> {
  if (building()) return null;
  try {
    return (await readJobs()).filter((j) => isOpen(j));
  } catch (err) {
    fallBackOrThrow(err, "the mockup's open positions");
    return null;
  }
}

/** One open position, or null (draft, deleted, closed, unknown, or the CMS cannot be read). */
export async function getJob(slug: string): Promise<JobPost | null> {
  return (await getJobs())?.find((j) => j.slug === slug) ?? null;
}

export { jobPath } from "./job-options";
