/**
 * The open positions drawn in the mockup (src/data/mockup/careers-sections.json), read into the fields of the Payload
 * "jobs" collection. `npm run import:jobs` creates them in the CMS; the website shows them only while it cannot read the
 * CMS (during `next build` and in local development without a database).
 */
import DATA from "@/data/mockup/careers-sections.json";
import type { Job } from "@/payload-types";
import { DEFAULT_WORKING_HOURS, JOB_TEAMS, JOB_TYPES, STANDARD_OFFERS } from "./job-options";

export type JobFields = Pick<
  Job,
  "title" | "slug" | "team" | "hot" | "location" | "employmentType" | "openings" | "salary" | "order" | "summary" |
  "responsibilities" | "requirements" | "offers" | "workingHours"
>;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITIES[e]).trim();
const items = (block: string, title: string) => {
  const ul = block.match(new RegExp(`<h4>${title}</h4><ul>([\\s\\S]*?)</ul>`))?.[1] ?? "";
  return [...ul.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => ({ text: text(m[1]) }));
};

/** The section of the mockup page that lists the open positions. */
const MOCKUP_ROLES_SECTION = DATA.sections.find((s) => s.includes('id="open-roles"')) ?? "";

export function mockupJobs(): JobFields[] {
  const out: JobFields[] = [];
  let team: JobFields["team"] | undefined;
  for (const m of MOCKUP_ROLES_SECTION.matchAll(/<div class="jb-g" data-dep="(\w+)">|<details class="jb" id="job-([^"]+)">([\s\S]*?)<\/details>/g)) {
    if (m[1]) { team = JOB_TEAMS.find((t) => t.value === m[1].toLowerCase())?.value; continue; }
    const [, , slug, body] = m;
    const head = body.match(/<h3>([\s\S]*?)<\/h3><span class="jb-meta">([\s\S]*?)<\/span><span class="jb-tg">/);
    if (!head || !team) throw new Error(`Cannot read the mockup job ${slug}`);
    const [, title, meta] = head;
    const [, location, type, openings, salary] = [...meta.matchAll(/<span>([\s\S]*?)<\/span>/g)].map((x) => text(x[1]));
    const offers = items(body, "What we offer");
    out.push({
      title: text(title.replace(/<span class="jb-hot">.*?<\/span>/, "")),
      slug,
      team,
      hot: title.includes("jb-hot"),
      location,
      employmentType: JOB_TYPES.find((t) => t.label.toLowerCase() === type.toLowerCase())?.value ?? "FULL_TIME",
      openings: Number.parseInt(openings, 10) || 1,
      salary: salary?.replace(/^Salary:\s*/, "") ?? "",
      order: out.length,
      summary: text(body.match(/<div class="jb-body"><p>([\s\S]*?)<\/p>/)?.[1] ?? ""),
      responsibilities: items(body, "What you will do"),
      requirements: items(body, "What you bring"),
      // The standard package is not stored: the page adds it, so a change to it reaches every job.
      offers: offers.map((o) => o.text).join("|") === STANDARD_OFFERS.join("|") ? [] : offers,
      workingHours: text(body.match(/<h4>Working hours<\/h4><p>([\s\S]*?)<\/p>/)?.[1] ?? "") || DEFAULT_WORKING_HOURS,
    });
  }
  return out;
}
