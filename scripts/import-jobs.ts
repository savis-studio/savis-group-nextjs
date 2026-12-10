/* Creates the open positions of the mockup (src/data/mockup/careers-sections.json) in the Payload "jobs" collection,
   published, so /careers keeps showing them once it reads the CMS. Jobs the CMS already has (same slug) are left alone.

   npm run import:jobs             creates the missing jobs
   DRY=1 npm run import:jobs       only prints what would happen */
import config from "@payload-config";
import { getPayload } from "payload";
import DATA from "../src/data/mockup/careers-sections.json";
import { DEFAULT_WORKING_HOURS, JOB_TEAMS, STANDARD_OFFERS } from "../src/lib/job-options";

const dry = process.env.DRY === "1";
const text = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[e as string] ?? "").trim();
const items = (block: string, title: string) => {
  const ul = block.match(new RegExp(`<h4>${title}</h4><ul>(.*?)</ul>`, "s"))?.[1] ?? "";
  return [...ul.matchAll(/<li>(.*?)<\/li>/gs)].map((m) => ({ text: text(m[1]) }));
};

const section = DATA.sections.find((s) => s.includes('id="open-roles"')) ?? "";
const jobs = [...section.matchAll(/<div class="jb-g" data-dep="(\w+)">|<details class="jb" id="job-([^"]+)">(.*?)<\/details>/gs)];
let team = "";
let order = 0;
const rows: Array<Record<string, unknown>> = [];
for (const m of jobs) {
  if (m[1]) { team = m[1].toLowerCase(); continue; }
  const [, , slug, body] = m;
  const head = body.match(/<h3>(.*?)<\/h3><span class="jb-meta">(.*?)<\/span>/s);
  if (!head || !JOB_TEAMS.some((t) => t.value === team)) throw new Error(`Cannot read job ${slug}`);
  const [, title, meta] = head;
  const [, location, type, openings, salary] = [...meta.matchAll(/<span>(.*?)<\/span>/g)].map((x) => text(x[1]));
  const offers = items(body, "What we offer");
  rows.push({
    title: text(title.replace(/<span class="jb-hot">.*?<\/span>/, "")),
    slug,
    team,
    hot: title.includes("jb-hot"),
    location,
    employmentType: type,
    openings: Number.parseInt(openings, 10) || 1,
    salary: salary?.replace(/^Salary:\s*/, "") ?? "",
    order: order++,
    summary: text(body.match(/<div class="jb-body"><p>(.*?)<\/p>/s)?.[1] ?? ""),
    responsibilities: items(body, "What you will do"),
    requirements: items(body, "What you bring"),
    // The standard package is not stored: the page adds it, and a change to it reaches every job.
    offers: offers.map((o) => o.text).join("|") === STANDARD_OFFERS.join("|") ? [] : offers,
    workingHours: text(body.match(/<h4>Working hours<\/h4><p>(.*?)<\/p>/s)?.[1] ?? "") || DEFAULT_WORKING_HOURS,
    _status: "published",
  });
}
if (!rows.length) throw new Error("No jobs found in the mockup data.");

const payload = await getPayload({ config });
const context = { disableRevalidate: true, skipAudit: true };
let created = 0;
for (const data of rows) {
  const have = (await payload.count({ collection: "jobs", where: { slug: { equals: data.slug as string } } })).totalDocs;
  if (have) { console.log(`kept     ${data.slug}`); continue; }
  console.log(`${dry ? "would create" : "created"} ${data.slug}`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!dry) await payload.create({ collection: "jobs", data: data as any, context });
  created++;
}
console.log(`${created} ${dry ? "to create" : "created"}, ${rows.length - created} kept.`);
process.exit(0);
