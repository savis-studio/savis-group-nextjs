import type { Metadata } from "next";
import { PageShell } from "@/components/page/PageShell";
import { InfoCard, JumpBar, LinkPills, NextSteps } from "@/components/solutions/Blocks";
import { Button, Card, Section, SectionHead } from "@/components/ui";
import { SmartLink } from "@/components/ui/SmartLink";
import {
  GLANCE_STATS, LEADERS, MEMBER_COMPANIES, MILESTONES, MISSION, NAME_MEANING, RESEARCH_LABS, SECTORS_SERVED, SIGNATURE,
  STORY_ERAS, STORY_INTRO, STRATEGY_DIRECTIONS, TRACK_RECORD, VALUES, VISION_2030,
} from "@/data/company-pages";
import company from "@/data/mockup/company.json";
import { buildMetadata } from "@/lib/seo";
import { DeferredGlobe } from "@/components/home/Deferred";
import { FilmSection } from "@/components/home/FilmSection";
import { FILMS } from "@/data/films";
import { getOffices } from "@/lib/content";

const PATH = "/about";

export const metadata: Metadata = buildMetadata({
  title: "About SAVIS Group",
  description: "A global technology company built on digital trust: founded in Hanoi in 2004, 700+ engineers, ten offices on four continents and national PKI since 2006.",
  path: PATH,
});

type Region = { k: string; hub: string; cities: string[][]; mk: string };
type BizLine = [string, string, string, string, string, string[]];

/** The photo cards after the milestones: [link, photo, alt text, label, title, call to action]. */
const INSIDE: Array<[string, string, string, string, string, string]> = [
  ["/about/culture", "/images/company/culture.jpg", "SAVIS colleagues celebrating together", "Life at SAVIS", "A culture built on trust and craft", "Our culture"],
  ["/careers", "/images/company/team-meeting.jpg", "New S-ers at an onboarding session at SAVIS", "Careers", "Join the S-ers", "See open roles"],
  ["/insights/sicw-2026", "/images/company/sicw-2026.jpg", "SAVIS delegation at Singapore International Cyber Week 2026", "Events", "With Vietnam's delegation at SICW 2026", "Read the story"],
];

export default function AboutPage() {
  const regions = company.regions as Region[];
  return (
    <PageShell
      path={PATH}
      eyebrow="Company"
      title="A global technology company built on digital trust."
      label="About"
      lead="SAVIS Group is a technology group founded in Vietnam in 2004, delivering national-grade projects for central banks, ministries, cities, banks and enterprises."
      actions={
        <>
          <Button href="/contact" onBand>Contact SAVIS</Button>
          <Button href="/careers" variant="ghost" onBand>Join us</Button>
        </>
      }
      aside={<DeferredGlobe offices={getOffices()} label="Globe showing SAVIS offices connected to Hanoi headquarters" />}
      cta={false}
    >
      <JumpBar
        links={[
          { href: "#glance", label: "SAVIS Group at a glance" },
          { href: "#film", label: "Our story in motion" },
          { href: "#story", label: "Our story" },
          { href: "#strategy", label: "Global strategy 2026–2030" },
          { href: "#name", label: "Our name" },
          { href: "#milestones", label: "Milestones" },
          { href: "#leadership", label: "Leadership" },
          { href: "#presence", label: "Global presence" },
        ]}
        actions={<Button href="/contact">Contact SAVIS</Button>}
      />

      <Section id="glance">
        <div className="sv-gl__head">
          <div>
            <span className="sv-eyebrow sv-eyebrow--rule">SAVIS Group at a glance</span>
            <h2>22+ years. <em>200+ international partners.</em> 5,000+ customers.</h2>
          </div>
          <p>SAVIS Group is a technology group founded in Vietnam in 2004. From headquarters and offices on four continents, more than 700 engineers, technology specialists, professors, PhDs and researchers work across our member companies and research labs - delivering national-grade projects for central banks, ministries, cities, banks and enterprises in Vietnam and Southeast Asia.</p>
        </div>
        <div className="sv-gl__stats">
          {GLANCE_STATS.map(([n, sfx, t]) => <div key={t} className="sv-gl__stat"><b>{n}{sfx && <small>{sfx}</small>}</b><span>{t}</span></div>)}
        </div>
        <div className="sv-gl__grid">
          <div className="sv-card sv-info">
            <h3 style={{ margin: 0 }}>A track record built on national programs</h3>
            <p style={{ margin: 0, color: "var(--muted)" }}>More than 22 years delivering projects where reliability and security are not optional.</p>
            <ul className="sv-gl__sig">{TRACK_RECORD.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul>
          </div>
          <div className="sv-card sv-info">
            <h3 style={{ margin: 0 }}>One group, many specialists</h3>
            <p style={{ margin: 0, color: "var(--muted)" }}>Member companies and research labs that design, build and run the technology.</p>
            <h4 className="sv-gl__h">Member companies</h4><ul className="sv-gl__tags">{MEMBER_COMPANIES.map((x) => <li key={x}>{x}</li>)}</ul>
            <h4 className="sv-gl__h">Research labs</h4><ul className="sv-gl__tags sv-gl__tags--lab">{RESEARCH_LABS.map((x) => <li key={x}>{x}</li>)}</ul>
            <h4 className="sv-gl__h">Sectors served</h4><ul className="sv-gl__tags">{SECTORS_SERVED.map((x) => <li key={x}>{x}</li>)}</ul>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>Vietnam · Southeast Asia · Asia-Pacific, the Middle East, Africa and the Americas</p>
          </div>
        </div>
      </Section>

      <section className="sv-section sv-home__film" id="film">
        <div className="sv-wrap">
          <SectionHead eyebrow="Our story in motion" title="From Hanoi 2004 to Vision 2030" />
          <FilmSection src={FILMS.brand.src} poster={FILMS.brand.poster} caption={FILMS.brand.label} />
        </div>
      </section>

      <Section tone="surface" id="story">
        <SectionHead eyebrow="Our story" title="From the nation’s root of trust to a global digital trust company" />
        <div style={{ maxWidth: 820 }}>{STORY_INTRO.map((p) => <p key={p} style={{ lineHeight: 1.65 }}>{p}</p>)}</div>
        <div className="sv-cols3" style={{ marginTop: "var(--space-30)" }}>
          {STORY_ERAS.map((e) => (
            <div key={e.years} className="sv-card sv-info">
              <span className="sv-eyebrow">{e.years}</span>
              <h3 style={{ margin: 0 }}>{e.title}</h3>
              <p style={{ margin: 0, color: "var(--muted)" }}>{e.text}</p>
            </div>
          ))}
        </div>
        <div className="sv-grid" style={{ marginTop: "var(--space-30)" }}>
          <InfoCard label="Mission" items={[MISSION]} />
          <InfoCard label="Signature" items={[SIGNATURE]} />
        </div>
        <div style={{ marginTop: "var(--space-30)" }}>
          <InfoCard label="Values" items={VALUES.map(([t, d]) => `${t} - ${d}`)} />
        </div>
      </Section>

      <Section className="sv-vis30" id="vision">
        <div className="sv-vis30__head">
          <span className="sv-eyebrow">Vision 2030</span>
          <h2>{VISION_2030.title}</h2>
          <p>{VISION_2030.text}</p>
        </div>
        <ol className="sv-vis30__arc">
          {VISION_2030.steps.map(([k, t, d], i) => <li key={t} style={{ ["--i" as string]: i }}><span>{k}</span><b>{t}</b><p>{d}</p></li>)}
        </ol>
      </Section>

      <Section id="strategy">
        <SectionHead eyebrow="Global strategy 2026–2030" title="Six core business lines, one Digital Trust platform" />
        <div className="sv-grid">
          {(company.bizLines as BizLine[]).map(([n, title, text, mode]) => (
            <div key={n} className="sv-card sv-info">
              <span className="sv-eyebrow">{n} · {mode}</span>
              <h3 style={{ margin: 0 }}>{title}</h3>
              <p style={{ margin: 0, color: "var(--muted)" }}>{text}</p>
            </div>
          ))}
        </div>
        <div style={{ margin: "var(--space-48) 0 var(--space-18)" }}>
          <SectionHead eyebrow="Strategic directions 2026–2030" title="Where we are taking the business" />
        </div>
        <div className="sv-cols3">{STRATEGY_DIRECTIONS.map(([t, d]) => <Card key={t} title={t}>{d}</Card>)}</div>
        <div style={{ marginTop: "var(--space-30)" }}><SmartLink href="/solutions" className="sv-go">All solutions →</SmartLink></div>
      </Section>

      <Section tone="surface" id="name">
        <SectionHead eyebrow="Our name" title="The meaning of SAVIS" />
        <p style={{ maxWidth: 820, lineHeight: 1.65 }}>{NAME_MEANING.text}</p>
        <LinkPills>{NAME_MEANING.letters.map(([l, w]) => <span key={l + w}><b>{l}</b> {w}</span>)}</LinkPills>
      </Section>

      <Section id="milestones">
        <SectionHead eyebrow="Milestones" title="Our journey" />
        <ol className="sv-steps">
          {MILESTONES.map(([y, t]) => (
            <li key={y}><span className="sv-steps__n">{y}</span><div><p style={{ margin: 0 }}>{t}</p></div></li>
          ))}
        </ol>
      </Section>

      <Section tone="surface" id="inside">
        <SectionHead eyebrow="Inside SAVIS" title="People, culture and our place on the global stage" />
        <div className="sv-inside">
          {INSIDE.map(([href, photo, alt, tag, title, cta]) => (
            <SmartLink key={href} href={href} className="sv-inside__card">
              <img src={photo} alt={alt} loading="lazy" />
              <span><em>{tag}</em><b>{title}</b><i>{cta} →</i></span>
            </SmartLink>
          ))}
        </div>
      </Section>

      <Section id="leadership">
        <SectionHead eyebrow="Leadership" title="Board of Management" />
        {LEADERS.map((g) => (
          <div key={g.group} style={{ marginBottom: "var(--space-30)" }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 18 }}>{g.group}</h3>
            <div className="sv-cols3">
              {g.people.map(([name, role, focus]) => (
                <div key={name} className="sv-card sv-info">
                  <span className="sv-eyebrow">{focus}</span>
                  <h4 style={{ margin: 0 }}>{name}</h4>
                  <p style={{ margin: 0, color: "var(--muted)" }}>{role}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section tone="surface" id="presence">
        <SectionHead eyebrow="Global presence" title="Where we work" />
        <div className="sv-grid">
          <div className="sv-card sv-info">
            <span className="sv-eyebrow">Global headquarters</span>
            <h3 style={{ margin: 0 }}>Hanoi, Vietnam</h3>
            <p style={{ margin: 0 }}>Viet A Tower, 9 Duy Tan<br />Ho Chi Minh City: Winhome, 25 Dao Duy Anh</p>
            <p style={{ margin: 0 }}>Hotline 1900 636156 · sales@savis-group.com</p>
          </div>
          {regions.map((r) => (
            <div key={r.k} className="sv-card sv-info">
              <span className="sv-eyebrow">{r.k} · Hub {r.hub}</span>
              <h3 style={{ margin: 0 }}>{r.mk}</h3>
              <p style={{ margin: 0 }}>{r.cities.map((c) => c[0]).join(" · ")}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "var(--space-30)" }}><SmartLink href="/contact" className="sv-go">Contact an office →</SmartLink></div>
      </Section>

      <NextSteps />
    </PageShell>
  );
}
