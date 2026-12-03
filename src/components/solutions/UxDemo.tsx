"use client";

import { useEffect, useState } from "react";
import { screenHtml } from "@/lib/ux-screens";

type Step = [icon: string, title: string, text: string | string[], extra?: unknown];

/** The user's journey as screens of a phone (or a desktop window) that step through by themselves; a click picks a step. */
export function UxDemo({ steps, desktop }: { steps: Step[]; desktop?: boolean }) {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!on || steps.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => (k + 1) % steps.length), 2600);
    return () => clearInterval(t);
  }, [on, steps.length]);
  return (
    <>
      {steps.length > 1 && (
        <div className="ux-ctl">
          <button type="button" aria-label={on ? "Pause demo" : "Play demo"} onClick={() => setOn(!on)}>
            {on
              ? <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              : <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z" /></svg>}
          </button>
          <span className="ux-st">DEMO · STEP {i + 1}/{steps.length}</span>
          <span className="ux-pb"><i style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></span>
        </div>
      )}
      <div className="ux">
        <div className="ux-row">
          {steps.map((s, k) => {
            const text = Array.isArray(s[2]) ? s[2].join(" · ") : s[2];
            return (
              <div key={k} style={{ display: "contents" }}>
                {k > 0 && <div className="ux-arrow" aria-hidden="true">→</div>}
                <figure className={`ux-step ${k === i ? "act" : "dim"}`} onClick={() => setI(k)}>
                  <div className={desktop ? "frame-desk" : "frame-phone"}>
                    <div className="fr-top">{desktop ? <><i /><i /><i /></> : <span>9:41</span>}</div>
                    <div className="fr-body" dangerouslySetInnerHTML={{ __html: `<b class="fr-title">${s[1]}</b>${screenHtml(s[0], s[3])}` }} />
                  </div>
                  <figcaption><span className="ux-n">{String(k + 1).padStart(2, "0")}</span><b>{s[1]}</b><span>{text}</span></figcaption>
                </figure>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
