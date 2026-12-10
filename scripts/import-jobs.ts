/* Creates the open positions of the mockup (src/data/mockup/careers-sections.json, read by src/lib/mockup-jobs.ts) in the
   Payload "jobs" collection, published and posted today, so /careers keeps showing them once it reads the CMS. Jobs the
   CMS already has (same slug, draft or published) are left alone.

   npm run import:jobs             creates the missing jobs
   DRY=1 npm run import:jobs       only prints what would happen */
import config from "@payload-config";
import { getPayload } from "payload";
import { mockupJobs } from "../src/lib/mockup-jobs";

const dry = process.env.DRY === "1";
const rows = mockupJobs();
if (!rows.length) throw new Error("No jobs found in the mockup data.");

const payload = await getPayload({ config });
const context = { disableRevalidate: true, skipAudit: true };
const postedAt = new Date().toISOString();
let created = 0;
for (const row of rows) {
  const have = (await payload.count({ collection: "jobs", where: { slug: { equals: row.slug } } })).totalDocs;
  if (have) { console.log(`kept     ${row.slug}`); continue; }
  console.log(`${dry ? "would create" : "created"} ${row.slug}`);
  if (!dry) await payload.create({ collection: "jobs", data: { ...row, postedAt, _status: "published" }, context });
  created++;
}
console.log(`${created} ${dry ? "to create" : "created"}, ${rows.length - created} kept.`);
process.exit(0);
