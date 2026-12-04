import { ReportCover } from "@/components/resources/ReportCover";
import { SmartLink } from "@/components/ui/SmartLink";
import { reportPath, type ReportSummary } from "@/lib/reports";

interface Row { key: string; eyebrow: string; title: string; summary?: string; reports: ReportSummary[] }

/** The reports first, then one row per whitepaper series in library order, its parts in sequence. */
function rows(reports: ReportSummary[]): Row[] {
  const single = reports.filter((r) => !r.series);
  const series = new Map<string, ReportSummary[]>();
  for (const r of reports) if (r.series) series.set(r.series.name, [...(series.get(r.series.name) ?? []), r]);
  return [
    ...(single.length ? [{ key: "reports", eyebrow: "Reports", title: "In-depth reports from SAVIS experts", summary: "Annual reports on AI security, post-quantum readiness and digital trust.", reports: single }] : []),
    ...[...series].map(([name, parts]) => ({
      key: name,
      eyebrow: "Whitepaper series",
      title: name,
      summary: parts.find((p) => p.series?.summary)?.series?.summary,
      reports: [...parts].sort((a, b) => (a.series?.part ?? 0) - (b.series?.part ?? 0)),
    })),
  ];
}

/** The library of reports: the in-depth reports first, then one row per whitepaper series. Shared by /resources and /resources/reports. */
export function ReportRows({ reports }: { reports: ReportSummary[] }) {
  return (
    <>
          {rows(reports).map((row) => (
            <section key={row.key} className="sv-rprow">
              <div className="sv-rprow__head">
                <span>{row.eyebrow}</span>
                <h2>{row.title}</h2>
                {row.summary && <p>{row.summary}</p>}
                <small>{row.reports.length} {row.reports.length === 1 ? "title" : "titles"}</small>
              </div>
              <div className="sv-rprow__grid">
                {row.reports.map((r) => (
                  <SmartLink key={r.slug} href={reportPath(r.slug)} className="sv-rpcard">
                    <ReportCover report={r} />
                    <em>{r.kind} · {r.topic}</em>
                    <h3>{r.title}</h3>
                    <p>{r.subtitle}</p>
                    <i>Request the {r.kind.toLowerCase()} →</i>
                  </SmartLink>
                ))}
              </div>
            </section>
          ))}
    </>
  );
}
