import type { CSSProperties, ReactNode } from "react";
import { thumbArt, vxArt, type ThumbSpec } from "@/lib/thumbs";
import { cn } from "./cn";
import { SmartLink } from "./SmartLink";

/** Card thumbnail: animated scene art on a colour-family background. Server-rendered; `VxActivate` starts the animation. */
export function Thumb({ spec, big, tone, className }: { spec: ThumbSpec; big?: boolean; tone?: string; className?: string }) {
  return (
    <span className={cn("uc-th", `uc-th-${spec.cls}`, big && "uc-th-big", tone && `p-${tone}`, className)} aria-hidden="true">
      <span dangerouslySetInnerHTML={{ __html: thumbArt(spec) }} />
      {spec.left && <em className="uc-steps">{spec.left}</em>}
    </span>
  );
}

/** The same frame as `Thumb`, holding a photo. */
export function PhotoThumb({ src, label, big = true, className }: { src: string; label?: string; big?: boolean; className?: string }) {
  return (
    <span className={cn("uc-th uc-th-photo", big && "uc-th-big", className)} aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" />
      {label && <em className="uc-steps">{label}</em>}
    </span>
  );
}

/** Thumbnail for industry cards: fixed seed and a captioned art. */
export function IndustryThumb({ icon, tag, tone, seed }: { icon: string; tag: string; tone: string; seed: number }) {
  return (
    <span className={cn("vxc-ban", `p-${tone}`)} aria-hidden="true" style={{ margin: 0, borderRadius: 14 }}>
      <span dangerouslySetInnerHTML={{ __html: vxArt(icon, seed) }} />
      {tag && <span className="vxc-tag">{tag}</span>}
    </span>
  );
}

/** A card that opens with the mockup's generated banner, bleeding to the card edges. */
export function BannerCard({ ban, hideTag, href, className, children }: { ban?: { art: string; seed: number; pal: string; tag: string }; hideTag?: boolean; href?: string; className?: string; children: ReactNode }) {
  const pad = "var(--space-26)";
  const cls = cn("sv-card", href && "sv-card--link", ban && "vxc", className);
  const style = { "--vxc-pt": pad, "--vxc-pr": pad, "--vxc-pl": pad } as CSSProperties;
  const body = (
    <>
      {ban && (
        <span className={cn("vxc-ban", `p-${ban.pal}`)} aria-hidden="true">
          <span dangerouslySetInnerHTML={{ __html: vxArt(ban.art, ban.seed) }} />
          {ban.tag && !hideTag && <span className="vxc-tag">{ban.tag}</span>}
        </span>
      )}
      {children}
    </>
  );
  return href ? <SmartLink href={href} className={cls} style={style}>{body}</SmartLink> : <div className={cls} style={style}>{body}</div>;
}
