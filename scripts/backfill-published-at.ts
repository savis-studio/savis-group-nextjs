/* Gives every published article that has no Published date the date its Date label names, so the admin list (which
   sorts an empty date first) puts it where it belongs. An article whose label names no date is only listed.
   The label on the cards does not change: cards show the Date label before the date.

   npm run backfill:published-at            writes the dates
   DRY=1 npm run backfill:published-at      only prints what would be written */
import config from "@payload-config";
import { getPayload } from "payload";
import { dateFromLabel } from "../src/lib/published-date";

const dry = Boolean(process.env.DRY);
const payload = await getPayload({ config });
const found = await payload.find({
  collection: "insights",
  where: { and: [{ _status: { equals: "published" } }, { publishedAt: { exists: false } }] },
  limit: 1000, pagination: false, depth: 0,
});
const left: string[] = [];
for (const d of found.docs) {
  const date = dateFromLabel(d.dateLabel);
  if (!date) { left.push(`${d.slug} (label: ${d.dateLabel || "none"})`); continue; }
  console.log(`${dry ? "would set" : "set"} ${d.slug}  ${d.dateLabel}  ->  ${date.slice(0, 10)}`);
  if (!dry) await payload.update({ collection: "insights", id: d.id, data: { publishedAt: date }, depth: 0, context: { skipAudit: true, disableRevalidate: true } });
}
console.log(`\n${found.docs.length - left.length} of ${found.docs.length} ${dry ? "would be " : ""}dated.`);
if (left.length) console.log(`No date can be read from the label, set by hand in the admin:\n  ${left.join("\n  ")}`);
process.exit(0);
