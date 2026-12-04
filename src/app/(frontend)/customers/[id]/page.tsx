import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchGraph } from "@/components/datasheet/ArchGraph";
import { CaseCard } from "@/components/home/CaseCard";
import { PageShell } from "@/components/page/PageShell";
import { CaseLibrary } from "@/components/hubs/CaseLibrary";
import { CaseArch } from "@/components/solutions/CaseArch";
import { NextSteps } from "@/components/solutions/Blocks";
import { Layers } from "@/components/solutions/Layers";
import { UxDemo } from "@/components/solutions/UxDemo";
import { WatchStrip } from "@/components/solutions/WatchStrip";
import { ZoneGraph } from "@/components/solutions/ZoneGraph";
import { Button, ProductCard, Section, SectionHead } from "@/components/ui";
import { HeroCard } from "@/components/ui/HeroMosaic";
import { SmartLink } from "@/components/ui/SmartLink";
import { Thumb } from "@/components/ui/Thumb";
import {
  getCaseCategories, getCaseDetail, getCases, getCaseUseCase, getIndustry, getProduct, roleTags,
} from "@/lib/content";
import { filmOfProduct } from "@/lib/films-server";
import { buildMetadata } from "@/lib/seo";
import { caseThumb, productThumb } from "@/lib/thumbs";
import { logicalToArch } from "@/lib/uc-arch";
import { watchFilms } from "@/lib/watch";

export const dynamicParams = false;
// A solution area (national, bankca, ...) is a page of its own next to the case studies.
const categoryOf = (id: string) => getCaseCategories().find((c) => c.id === id && getCases().some((x) => x.cat === id));
export const generateStaticParams = () => [...getCaseCategories().filter((c) => categoryOf(c.id)), ...getCases()].map((c) => ({ id: c.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).id;
  const area = categoryOf(id);
  if (area) return buildMetadata({ title: `${area.name} case studies`, description: (area as { lead?: string }).lead ?? area.name, path: `/customers/${id}` });
  const c = getCaseDetail(id);
  if (!c) return {};
  return buildMetadata({ title: `${c.client}: ${c.title}`, description: c.summary, path: `/customers/${c.id}` });
}

const Tick = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default async function CasePage({ params }: Props) {
  const id = (await params).id;
  if (categoryOf(id)) return <CaseLibrary catId={id} />;
  const c = getCaseDetail(id);
  if (!c) notFound();
  const cat = getCaseCategories().find((x) => x.id === c.cat);
  const category = cat?.name ?? "";
  const products = c.products.flatMap((s) => getProduct(s) ?? []);
  const inds = c.ind.flatMap((i) => getIndustry(i) ?? []);
  const u = getCaseUseCase(c.id);
  const logical = u ? logicalToArch(u) : null;
  const related = getCases().filter((x) => x.id !== c.id && (x.cat === c.cat || x.client === c.client)).slice(0, 3);

  return (
    <PageShell
      path={`/customers/${c.id}`}
      eyebrow={`Case study · ${category}${c.year ? ` · ${c.year}` : ""}`}
      title={c.title}
      aside={<HeroCard spec={caseThumb(c as never)} />}
      lead={c.summary}
      trail={[{ label: "Insights", href: "/insights" }, { label: "Case studies", href: "/customers" }, ...(category ? [{ label: category, href: `/customers/${c.cat}` }] : [])]}
      actions={<Button href="/contact" onBand>Discuss a similar project</Button>}
      cta={false}
    >
      <Section>
        <div className="sv-casepg">
          <aside className="sv-card sv-glance">
            <span className="sv-eyebrow">At a glance</span>
            <dl>
              <dt>Client</dt><dd>{c.clientFull}</dd>
              <dt>Country</dt><dd>{c.country}</dd>
              {c.year ? <><dt>Year</dt><dd>{c.year}</dd></> : null}
              <dt>Industry</dt>
              <dd>{inds.map((i, k) => <span key={i.id}>{k > 0 && ", "}<SmartLink href={`/industries/${i.id}`}>{i.name.split(",")[0]}</SmartLink></span>)}</dd>
              <dt>Standards</dt><dd>{c.standards.join(" · ")}</dd>
              <dt>Products</dt>
              <dd>{products.map((p, k) => <span key={p.slug}>{k > 0 && ", "}<SmartLink href={`/products/${p.slug}`}>{p.name}</SmartLink></span>)}</dd>
            </dl>
          </aside>
          <div className="sv-casebody">
            <h2>The challenge</h2>
            <p>{c.challenge}</p>
            <h2>The solution</h2>
            <p>{c.solution}</p>
            {c.arch.length >= 3 ? <CaseArch arch={c.arch} client={c.client} /> : <Layers layers={c.arch} label="Solution architecture" />}
            <h2>What SAVIS delivered</h2>
            <ul>{c.scope.map((s) => <li key={s}>{s}</li>)}</ul>
            <h2>Results</h2>
            <div className="sv-results">{c.results.map((r) => <div key={r}><Tick /><span>{r}</span></div>)}</div>
            <p className="sv-note">Quantified results are published only with client approval.</p>
          </div>
        </div>
      </Section>

      {u && (
        <>
          <Section tone="surface" id="journey">
            <SectionHead eyebrow="User journey · UI/UX flow" title={u.name}>
              <SmartLink href={`/use-cases/${u.id}`} className="sv-more">Open the use case →</SmartLink>
            </SectionHead>
            <UxDemo steps={u.flow as never} desktop={u.ui !== "mobile"} />
          </Section>
          <Section id="architecture">
            <SectionHead eyebrow="Logical architecture" title="Layers and components" />
            {logical ? <ArchGraph arch={logical} name={u.name.length > 30 ? `${u.name.slice(0, 28)}…` : u.name} /> : <Layers layers={u.logical} label="Logical architecture" />}
          </Section>
          <Section id="system">
            <SectionHead eyebrow="System architecture" title="Network zones" />
            {u.system.length ? <ZoneGraph zones={u.system} name={u.name} /> : <Layers layers={u.system} label="System architecture by network zone" />}
          </Section>
        </>
      )}

      {products.length > 0 && (
        <Section tone="surface" id="products">
          <SectionHead eyebrow="Products used" title="Built with SAVIS technology" />
          <div className="sv-grid">
            {products.map((p) => {
              const film = filmOfProduct(p.slug);
              const thumb = film
                ? <span className="sv-cthumb" style={{ backgroundImage: `url(${film.poster})` }} aria-hidden="true"><i><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg></i></span>
                : <Thumb spec={productThumb(p)} />;
              return <ProductCard key={p.slug} thumb={thumb} name={p.name} description={p.desc} tags={roleTags(p)} href={`/products/${p.slug}`} />;
            })}
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section>
          <SectionHead eyebrow="Related case studies" title={`More from ${category}`}>
            <SmartLink href="/customers" className="sv-more">All case studies →</SmartLink>
          </SectionHead>
          <div className="sv-cols3">
            {related.map((x) => <CaseCard key={x.id} item={x} category={category} />)}
          </div>
        </Section>
      )}

      <WatchStrip films={watchFilms(c.products)} />
      <NextSteps />
    </PageShell>
  );
}
