import { SmartLink } from "@/components/ui/SmartLink";

export interface HubLink { href: string; label: string; count?: number; current?: boolean }

/** The sticky filter bar of the case study and use case libraries. Every chip is a page of its own (as in the mockup). */
export function HubLinks({ links, label }: { links: HubLink[]; label: string }) {
  return (
    <nav className="sv-hf__bar" aria-label={label}>
      <div className="sv-wrap">
        {links.map((l) => (
          <SmartLink key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>
            {l.label}{l.count != null && <i>{l.count}</i>}
          </SmartLink>
        ))}
      </div>
    </nav>
  );
}
