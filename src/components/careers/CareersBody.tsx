"use client";

import { useEffect, useRef } from "react";
import DATA from "@/data/mockup/careers-sections.json";
import "@/styles/careers.css";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Everything of the Careers page under the hero, as the mockup draws it: life photos, what you would build, teams, perks, open positions (team filter and search) and life at SAVIS. */
export function CareersBody() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sec = root.current?.querySelector<HTMLElement>("#open-roles");
    const dep = sec?.querySelector<HTMLSelectElement>("#jbDep");
    const q = sec?.querySelector<HTMLInputElement>("#jbQ");
    if (!sec || !dep || !q) return;
    const run = () => {
      const d = dep.value;
      const words = norm(q.value).split(/\s+/).filter(Boolean);
      let n = 0;
      sec.querySelectorAll<HTMLElement>(".jb-g").forEach((g) => {
        let k = 0;
        g.querySelectorAll<HTMLElement>(".jb").forEach((j) => {
          const ok = (!d || g.dataset.dep === d) && words.every((w) => norm(j.textContent ?? "").includes(w));
          j.hidden = !ok;
          if (ok) k++;
        });
        g.hidden = !k;
        n += k;
      });
      const empty = sec.querySelector<HTMLElement>(".v67-empty");
      if (empty) empty.hidden = n > 0;
    };
    dep.addEventListener("change", run);
    q.addEventListener("input", run);
    return () => { dep.removeEventListener("change", run); q.removeEventListener("input", run); };
  }, []);
  return <div ref={root} dangerouslySetInnerHTML={{ __html: DATA.sections.join("\n") }} />;
}
