import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jobMeta } from "@/components/careers/open-roles";
import { PageShell } from "@/components/page/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button, KeyValueList, Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import { escapeHtml as h } from "@/lib/inline";
import { HANOI_OFFICE, JOB_APPLY_EMAIL, JOB_OFFICE, STANDARD_OFFERS } from "@/lib/job-options";
import { getJob, getJobs, jobPath, type JobPost } from "@/lib/jobs";
import { buildMetadata, jobPostingLd } from "@/lib/seo";
import "@/styles/careers.css";

// Jobs are published in the CMS, so no address is known while building: each page is rendered when first asked for.
export const generateStaticParams = () => [];
// A closing date ends the page on its own day, without an edit to purge it.
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const j = await getJob((await params).slug);
  if (!j) return { title: "Page not found" };
  return buildMetadata({ title: j.title, description: `${j.summary} ${j.location}, ${j.typeLabel.toLowerCase()}.`, path: jobPath(j.slug) });
}

const offersOf = (j: JobPost): readonly string[] => (j.offers.length ? j.offers : STANDARD_OFFERS);
const mailto = (j: JobPost) => `mailto:${JOB_APPLY_EMAIL}?subject=${encodeURIComponent(`Application: ${j.title}`)}`;
const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

/** The job's text as HTML, for the structured data. */
function descriptionHtml(j: JobPost): string {
  const list = (title: string, items: readonly string[]) => (items.length ? `<h3>${title}</h3><ul>${items.map((i) => `<li>${h(i)}</li>`).join("")}</ul>` : "");
  return `<p>${h(j.summary)}</p>${list("What you will do", j.responsibilities)}${list("What you bring", j.requirements)}${list("What we offer", offersOf(j))}` +
    (j.workingHours ? `<h3>Working hours</h3><p>${h(j.workingHours)}</p>` : "");
}

function Points({ title, items }: { title: string; items: readonly string[] }) {
  if (!items.length) return null;
  return <section><h2>{title}</h2><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></section>;
}

export default async function JobPage({ params }: Props) {
  const j = await getJob((await params).slug);
  if (!j) notFound();
  const others = ((await getJobs()) ?? []).filter((o) => o.slug !== j.slug).sort((a, b) => Number(b.team === j.team) - Number(a.team === j.team)).slice(0, 3);
  const facts: Array<[string, string]> = [
    ["Team", j.teamLabel],
    ["Location", j.location],
    ["Type", j.typeLabel],
    ["Openings", String(j.openings)],
    ...(j.salary ? [["Salary", j.salary] as [string, string]] : []),
    ...(j.postedAt ? [["Posted", date(j.postedAt)] as [string, string]] : []),
    ...(j.validThrough ? [["Apply by", date(j.validThrough)] as [string, string]] : []),
  ];
  return (
    <PageShell
      path={jobPath(j.slug)}
      trail={[{ label: "Careers", href: "/careers" }]}
      eyebrow={j.teamLabel}
      title={j.title}
      shortLabel={j.title.length > 40 ? "Open role" : undefined}
      lead={j.summary}
      actions={
        <>
          <Button href={mailto(j)} onBand>Apply by email</Button>
          <Button href="/careers#open-roles" variant="ghost" onBand>All open roles</Button>
        </>
      }
      cta={false}
      journey={false}
    >
      {j.postedAt && (
        <JsonLd
          data={jobPostingLd({
            title: j.title,
            descriptionHtml: descriptionHtml(j),
            path: jobPath(j.slug),
            datePosted: j.postedAt,
            validThrough: j.validThrough,
            employmentType: j.type,
            openings: j.openings,
            address: /hanoi/i.test(j.location) ? HANOI_OFFICE : { addressLocality: j.location },
          })}
        />
      )}
      <Section>
        <div className="jbp">
          <div className="jbp-main">
            {j.hot && <p className="jbp-hot"><span className="jb-hot">HOT</span> We are hiring for this role now.</p>}
            <Points title="What you will do" items={j.responsibilities} />
            <Points title="What you bring" items={j.requirements} />
            <Points title="What we offer" items={offersOf(j)} />
            {j.workingHours && <section><h2>Working hours</h2><p>{j.workingHours}</p></section>}
          </div>
          <aside className="jbp-side" aria-label="About this role">
            <KeyValueList items={facts} />
            <div className="jbp-apply" id="apply">
              <h2>How to apply</h2>
              <p>
                Send your CV to <a href={`mailto:${JOB_APPLY_EMAIL}`}>{JOB_APPLY_EMAIL}</a> with the job title in the subject line.
              </p>
              <Button href={mailto(j)}>Apply by email</Button>
              <p className="jbp-office">Office: {JOB_OFFICE}.</p>
            </div>
          </aside>
        </div>
      </Section>
      {others.length > 0 && (
        <Section tone="surface">
          <SectionHead eyebrow="Open positions" title="Other roles at SAVIS">
            <Button href="/careers#open-roles" variant="ghost">All open roles</Button>
          </SectionHead>
          <div className="jb-list">
            {others.map((o) => (
              <SmartLink key={o.slug} className="jb jb--link" href={jobPath(o.slug)}>
                <span className="jb-row">
                  <h3>{o.title}{o.hot && <span className="jb-hot">HOT</span>}</h3>
                  <span className="jb-meta">{jobMeta(o).map((m) => <span key={m}>{m}</span>)}</span>
                  <span className="jb-tg">View role</span>
                </span>
              </SmartLink>
            ))}
          </div>
        </Section>
      )}
    </PageShell>
  );
}
