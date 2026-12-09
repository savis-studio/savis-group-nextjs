import { SmartLink } from "@/components/ui/SmartLink";
import { PhotoThumb, Thumb } from "@/components/ui/Thumb";
import type { CaseStudy } from "@/lib/content";
import type { ArticleSummary } from "@/lib/insights";
import type { ListArt } from "@/lib/list-art";
import { caseThumb, newsThumb, stripWords, vxArt } from "@/lib/thumbs";

/** Row of the Tech bulletins tab: category and date, title, summary. */
export function BulletinRow({ item }: { item: ArticleSummary }) {
  return (
    <SmartLink href={`/insights/${item.id}`} className="sv-bul">
      <span className="sv-bul__meta">{item.cat} · {item.date}</span>
      <h3>{item.title}</h3>
      <p>{item.sum}</p>
    </SmartLink>
  );
}

/** The article's photo, or its illustration. `chip` shows the category on the picture. */
function Art({ item, chip }: { item: ArticleSummary; chip?: boolean }) {
  if (item.cover) return <PhotoThumb src={item.cover.src} label={chip ? item.cat : undefined} big={false} />;
  const spec = newsThumb(item);
  return <Thumb spec={chip ? spec : { ...spec, left: undefined }} />;
}

/** Boxed card of a tab's listing: banner, category and date, title, summary and, unless turned off, sources. */
export function ListCard({ item, category, region, art, sources = true }: { item: ArticleSummary; category: string; region?: string; art?: ListArt; sources?: boolean }) {
  const names = sources ? [...new Set(item.sources.map((s) => s.name))].slice(0, 2).join(", ") : "";
  const more = item.sources.length - 2;
  return (
    <SmartLink href={`/insights/${item.id}`} className="sv-lcard">
      <span className="sv-lcard__ban">
        {art ? (
          <span className={`vxc-ban p-${art.palette}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: stripWords(vxArt(art.icon, art.seed)) }} />
        ) : <Art item={item} />}
      </span>
      <span className="sv-lcard__meta">
        <b>{category}</b>
        {region && <i>{region}</i>}
        <span>{item.date}</span>
      </span>
      <h3>{item.title}</h3>
      <p>{item.sum}</p>
      {names && <span className="sv-lcard__src">Source: {names}{more > 0 ? ` +${more}` : ""}</span>}
      <span className="sv-go">Read more →</span>
    </SmartLink>
  );
}

/** Card of the overview's "Expert insights" row, labelled by topic and sector. */
export function ExpertCard({ item, sector }: { item: ArticleSummary; sector: string }) {
  return (
    <SmartLink href={`/insights/${item.id}`} className="sv-xcard">
      <span className="sv-xcard__th"><Art item={item} chip /></span>
      <span className="sv-xcard__body">
        <span className="sv-xcard__chips"><span>{item.cat}</span><span>{sector}</span></span>
        <h3>{item.title}</h3>
        <p>{item.sum}</p>
        <span className="sv-go">Read the analysis →</span>
      </span>
    </SmartLink>
  );
}

/** Case study teaser in the overview's style (the case study library keeps its own card). */
export function CaseStory({ item, category }: { item: CaseStudy; category: string }) {
  return (
    <SmartLink href={`/customers/${item.id}`} className="sv-story">
      <Thumb spec={caseThumb(item)} />
      <span className="sv-story__meta">{category}</span>
      <h3>{item.title}</h3>
      <span className="sv-story__sub">{item.client}</span>
    </SmartLink>
  );
}

/** Card of a case study written in the CMS, in the style of the case library's cards. */
export function CmsCaseCard({ item }: { item: ArticleSummary }) {
  return (
    <SmartLink href={`/insights/${item.id}`} className="sv-hfc">
      <Art item={item} />
      <span className="sv-hfc__b"><em>Case study · {item.date}</em><b>{item.title}</b><span>{item.sum}</span></span>
    </SmartLink>
  );
}

/** Teaser of a CMS case study in the overview's style. */
export function CmsCaseStory({ item }: { item: ArticleSummary }) {
  return (
    <SmartLink href={`/insights/${item.id}`} className="sv-story">
      <Art item={item} />
      <span className="sv-story__meta">Case study</span>
      <h3>{item.title}</h3>
      <span className="sv-story__sub">{item.date}</span>
    </SmartLink>
  );
}

/** Large picture card in a hero: the latest article, and on the overview a featured case study under it. */
export function LatestCard({ href, caption, title, item, caseItem }: { href: string; caption: string; title: string; item?: ArticleSummary; caseItem?: CaseStudy }) {
  return (
    <SmartLink href={href} className={caseItem ? "sv-latest__c sv-latest__c--s" : "sv-latest__c"}>
      {caseItem ? <Thumb spec={caseThumb(caseItem)} big /> : item && <Art item={item} />}
      <span><em>{caption}</em><b>{title}</b></span>
    </SmartLink>
  );
}
