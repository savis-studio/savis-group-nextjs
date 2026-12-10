import { escapeHtml as h } from "@/lib/inline";
import { JOB_APPLY_EMAIL, JOB_TEAMS, jobPath } from "@/lib/job-options";
import type { JobPost } from "@/lib/jobs";

/** The facts in a job's row and at the top of its page. */
export const jobMeta = (j: JobPost): string[] =>
  [j.teamLabel, j.location, j.typeLabel, `${j.openings} ${j.openings === 1 ? "opening" : "openings"}`, j.salary ? `Salary: ${j.salary}` : ""].filter(Boolean);

// The id keeps the old links (/careers#job-<slug>) landing on the row.
const row = (j: JobPost): string =>
  `<a class="jb jb--link" id="job-${h(j.slug)}" href="${h(jobPath(j.slug))}"><span class="jb-row">` +
  `<h3>${h(j.title)}${j.hot ? '<span class="jb-hot">HOT</span>' : ""}</h3>` +
  `<span class="jb-meta">${jobMeta(j).map((m) => `<span>${h(m)}</span>`).join("")}</span>` +
  `<span class="jb-sum">${h(j.summary)}</span><span class="jb-tg">View role</span></span></a>`;

/** The “Open positions” section of /careers: one row per job, linking to its page (CareersBody adds the team filter and search). */
export function renderOpenRoles(jobs: readonly JobPost[]): string {
  const n = jobs.length;
  const head = `<section class="sv-section jb-sec" id="open-roles"><div class="sv-wrap"><div class="sv-sec-head"><div><span class="sv-eyebrow sv-eyebrow--rule">Open positions</span><h2>Join the S-ers</h2></div></div>`;
  if (!n) {
    return `${head}<p class="muted" style="max-width:760px;margin:0">There are no open positions at the moment. You can still send your CV to <a href="mailto:${JOB_APPLY_EMAIL}" style="color:var(--brand);font-weight:600">${JOB_APPLY_EMAIL}</a> and we will keep it for the next role.</p></div></section>`;
  }
  const place = jobs.every((j) => /hanoi/i.test(j.location)) ? " in Hanoi" : "";
  const intro = `${n} open ${n === 1 ? "position" : "positions"}${place} across technology, business and corporate teams. Select a role to read the full job description.`;
  const tools =
    `<div class="jb-tools v67-bar"><div class="v67-sel"><label for="jbDep">Team</label><select id="jbDep"><option value="">All teams</option>` +
    JOB_TEAMS.map((t) => `<option value="${t.value}">${h(t.label)}</option>`).join("") +
    `</select></div><div class="v67-q"><label for="jbQ">Search</label><input id="jbQ" type="search" placeholder="Search roles" autocomplete="off"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg></div></div>`;
  const groups = JOB_TEAMS.flatMap((t) => {
    const mine = jobs.filter((j) => j.team === t.value);
    return mine.length ? [`<div class="jb-g" data-dep="${t.value}"><h3 class="jb-grp">${h(t.label)}</h3><div class="jb-list">${mine.map(row).join("")}</div></div>`] : [];
  });
  return `${head}<p class="muted" style="max-width:760px;margin:0 0 6px">${intro}</p>\n${tools}\n<div class="jb-all">${groups.join("")}</div>\n<p class="v67-empty" hidden="">No roles match your search.</p></div></section>`;
}

/** The count in the “What you get” section, which links to the list. */
export const openRolesLink = (n: number): string =>
  n ? `<p class="muted" style="font-size:14px;margin-top:16px">Open roles: <a href="#open-roles" style="color:var(--brand);font-weight:600">${n} open ${n === 1 ? "position" : "positions"} below</a></p>` : "";
