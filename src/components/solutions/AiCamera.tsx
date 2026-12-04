"use client";
import SECTIONS from "@/data/mockup/ai-camera-sections.json";

const MODELS: Array<[string, string]> = [["d4", "SX-D4"], ["b8", "SX-B8"], ["l4", "SX-L4"], ["m16", "SX-M16"], ["p4", "SX-P4"]];
const NAV: Array<[string, string]> = [["cam-family", "Product family"], ["cam-spec", "Specifications"], ["cam-design", "Design"], ["cam-security", "Security architecture"], ["cam-compliance", "Compliance"], ["cam-sovereign", "Sovereign delivery"]];

/** The rotating render of the five camera models, as the mockup shows it in the hero of AI Camera Security. */
export function CamCarousel() {
  return (
    <div className="carou" aria-hidden="true">
      <div className="carou-in">
        {MODELS.map(([k, code], i) => (
          <div className="carou-it" style={{ "--i": i } as React.CSSProperties} key={k}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/devices/cam-${k}.webp`} alt="" />
            <span>{code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Product family, specifications, design, security architecture, threats, deployment rules, compliance and sovereign delivery of the AI camera line, with the jump bar above them. */
export function AiCameraSections() {
  const go = (id: string) => {
    const t = document.getElementById(id);
    if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 130, behavior: "smooth" });
  };
  return (
    <>
      <div className="cam-subnav" role="navigation" aria-label="AI Camera sections">
        <div className="sv-wrap">
          {NAV.map(([id, label]) => <button type="button" key={id} onClick={() => go(id)}>{label}</button>)}
        </div>
      </div>
      <div dangerouslySetInnerHTML={{ __html: SECTIONS.sections.join("\n") }} />
    </>
  );
}
