"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { NavLink as SmartLink } from "./NavLink";
import { companyMenu } from "./nav-data";
import type { FeatureCard } from "./nav-data";

const Chev = () => <svg className="sv-mx__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>;

type GroupId = (typeof companyMenu.groups)[number]["id"] | "featured";

/**
 * Company mega menu: the groups on the left, cards on the right. Pointing at a group, or focusing it, previews its
 * cards; clicking it opens the group's page. Right Arrow moves into the cards and Left Arrow comes back.
 */
export function CompanyMenu({ art, onNavigate, Cards }: {
  art: Record<string, string>;
  onNavigate: () => void;
  Cards: (props: { cards: FeatureCard[]; art: Record<string, string>; onNavigate: () => void }) => React.ReactNode;
}) {
  const [active, setActive] = useState<GroupId>("featured");
  const group = companyMenu.groups.find((g) => g.id === active);

  // A short delay, so crossing a row on the way to the cards does not change them.
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);
  const aim = (id: GroupId) => (e: PointerEvent) => {
    if (e.pointerType === "touch" || id === active) return cancel();
    cancel();
    timer.current = window.setTimeout(() => setActive(id), active === "featured" ? 80 : 160);
  };
  const show = (id: GroupId) => { cancel(); setActive(id); };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const root = e.currentTarget;
    const target = e.target as HTMLElement;
    const row = target.closest<HTMLElement>("[data-cat]");
    if (e.key === "ArrowRight" && row) {
      e.preventDefault();
      flushSync(() => show(row.dataset.cat as GroupId));
      root.querySelector<HTMLElement>(".sv-mx__card")?.focus();
    } else if (e.key === "ArrowLeft" && target.closest(".sv-rf__panel") && active !== "featured") {
      e.preventDefault();
      root.querySelector<HTMLElement>(`[data-cat="${active}"] a`)?.focus();
    }
  };

  const head = group
    ? { title: group.label, more: group.more }
    : { title: "Featured", more: companyMenu.all };
  const cards = group ? group.cards : companyMenu.cards;

  return (
    <div className="sv-rf" onKeyDown={onKey}>
      <div className="sv-rf__side">
        <span className="sv-mx__k">{companyMenu.heading}</span>
        <ul className="sv-rf__cats">
          {companyMenu.groups.map((g) => (
            <li key={g.id} data-cat={g.id} onPointerEnter={aim(g.id)} onPointerLeave={cancel} onFocus={() => show(g.id)}>
              <SmartLink href={g.href} data-active={active === g.id ? "" : undefined} aria-keyshortcuts="ArrowRight" onClick={onNavigate}>{g.label}<Chev /></SmartLink>
            </li>
          ))}
        </ul>
        <SmartLink href={companyMenu.contact.href} className="sv-mx__more" onClick={onNavigate}>{companyMenu.contact.label}</SmartLink>
        <SmartLink href={companyMenu.partner.href} className="sv-mx__more" onClick={onNavigate}>{companyMenu.partner.label}</SmartLink>
      </div>
      <div className="sv-rf__panel" onPointerEnter={cancel}>
        <div className="sv-mx__head"><span className="sv-mx__k">{head.title}</span><SmartLink href={head.more.href} onClick={onNavigate}>{head.more.label}</SmartLink></div>
        <div key={active}><Cards cards={cards} art={art} onNavigate={onNavigate} /></div>
      </div>
    </div>
  );
}
