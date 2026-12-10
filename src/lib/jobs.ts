/**
 * Open positions on /careers: the jobs published in the CMS. While `next build` runs (no database) and in local
 * development without a database the page keeps the roles of the bundled mockup (`null`); an empty CMS means no open
 * positions. In a production server a read error is thrown so the last good page stays (see cms-fallback.ts).
 */
import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import type { Job } from "@/payload-types";
import { JOBS_TAG } from "./cache-tags";
import { fallBackOrThrow, isBuilding as building, withDatabase } from "./cms-fallback";
import { JOB_TEAMS, type JobTeam } from "./job-options";

export interface JobPost {
  slug: string;
  title: string;
  team: JobTeam;
  hot: boolean;
  location: string;
  type: string;
  openings: number;
  salary?: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  /** Empty: the standard package. */
  offers: string[];
  workingHours?: string;
}

const texts = (rows: Array<{ text: string }> | null | undefined): string[] => (rows ?? []).map((r) => r.text);
const TEAMS = new Set<string>(JOB_TEAMS.map((t) => t.value));

function toPost(d: Job): JobPost {
  return {
    slug: d.slug,
    title: d.title,
    team: TEAMS.has(d.team) ? d.team : "corporate",
    hot: !!d.hot,
    location: d.location,
    type: d.employmentType,
    openings: d.openings ?? 1,
    salary: d.salary?.trim() || undefined,
    summary: d.summary,
    responsibilities: texts(d.responsibilities),
    requirements: texts(d.requirements),
    offers: texts(d.offers),
    workingHours: d.workingHours?.trim() || undefined,
  };
}

/** Throws when the database is unreachable, so a failure is never cached. */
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

/** Published jobs in page order, or null while building or in local development without a database. */
export async function getJobs(): Promise<JobPost[] | null> {
  if (building()) return null;
  try {
    return await readJobs();
  } catch (err) {
    fallBackOrThrow(err, "the bundled open positions");
    return null;
  }
}
