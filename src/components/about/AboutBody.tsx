"use client";

import { useEffect, useRef, type ReactNode } from "react";
import DATA from "@/data/mockup/about-sections.json";
import "@/styles/about.css";

const html = (s: string[]) => ({ __html: s.join("\n") });

/** The About page under the hero as the mockup draws it: the sticky section bar with scroll tracking, the timeline that fills as you scroll and the letters of the name; the film sits between the first and second part. */
export function AboutBody({ film }: { film: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const cleanup: Array<() => void> = [];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = () => document.querySelector<HTMLElement>("header") ?? { offsetHeight: 0 } as HTMLElement;

    const nav = el.querySelector<HTMLElement>(".abn");
    if (nav) {
      const btns = [...nav.querySelectorAll<HTMLButtonElement>("button[data-abn]")];
      const setTop = () => nav.style.setProperty("--abn-top", header().offsetHeight + "px");
      const off = () => nav.offsetHeight + header().offsetHeight + 8;
      const click = (b: HTMLButtonElement) => () => {
        const t = document.getElementById(b.dataset.abn ?? "");
        if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - off() + 8, behavior: reduce ? "auto" : "smooth" });
      };
      const handlers = btns.map((b) => { const h = click(b); b.addEventListener("click", h); return [b, h] as const; });
      let raf = 0;
      const spy = () => {
        raf = 0;
        const y = off() + 40;
        let cur: HTMLButtonElement | null = null;
        btns.forEach((b) => { const t = document.getElementById(b.dataset.abn ?? ""); if (t && t.getBoundingClientRect().top <= y) cur = b; });
        btns.forEach((b) => b.setAttribute("aria-current", b === cur ? "true" : "false"));
        const c = cur as HTMLButtonElement | null;
        const l = nav.querySelector<HTMLElement>(".abn-l");
        if (c && l) { const bl = c.offsetLeft, br = bl + c.offsetWidth; if (bl < l.scrollLeft || br > l.scrollLeft + l.clientWidth) l.scrollTo({ left: bl - 24, behavior: "smooth" }); }
      };
      const on = () => { if (!raf) raf = requestAnimationFrame(spy); };
      const rs = () => { setTop(); on(); };
      setTop();
      addEventListener("scroll", on, { passive: true });
      addEventListener("resize", rs);
      spy();
      cleanup.push(() => { removeEventListener("scroll", on); removeEventListener("resize", rs); handlers.forEach(([b, h]) => b.removeEventListener("click", h)); });
    }

    const tl = el.querySelector<HTMLElement>(".vx-tl");
    if (tl) {
      const items = [...tl.querySelectorAll<HTMLElement>(":scope > li")];
      const f = () => {
        const r = tl.getBoundingClientRect();
        const mark = innerHeight * 0.62;
        tl.style.setProperty("--p", Math.min(1, Math.max(0, (mark - r.top) / r.height)).toFixed(3));
        items.forEach((li) => li.classList.toggle("on", li.getBoundingClientRect().top < mark || reduce));
      };
      let raf = 0;
      const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; f(); }); };
      addEventListener("scroll", on, { passive: true });
      addEventListener("resize", on);
      f();
      cleanup.push(() => { removeEventListener("scroll", on); removeEventListener("resize", on); });
    }

    const nl = el.querySelector<HTMLElement>(".name-ltr");
    if (nl) {
      if (reduce) nl.classList.add("nl-go");
      else {
        nl.classList.add("nl-arm");
        const io = new IntersectionObserver((es) => {
          if (es.some((e) => e.isIntersecting)) { nl.classList.remove("nl-arm"); nl.classList.add("nl-go"); io.disconnect(); }
        }, { threshold: 0.35 });
        io.observe(nl);
        cleanup.push(() => io.disconnect());
      }
    }
    return () => cleanup.forEach((c) => c());
  }, []);
  return (
    <div ref={root} className="mk-html" style={{ display: "contents" }}>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: DATA.nav }} />
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={html(DATA.before)} />
      {film}
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={html(DATA.after)} />
    </div>
  );
}
