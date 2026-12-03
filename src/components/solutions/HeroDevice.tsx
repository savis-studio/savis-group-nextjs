import graphics from "@/data/mockup/graphics.json";

const DEV = graphics.dev as Record<string, string>;
const HERO = graphics.heroDev as unknown as Record<string, [string[], string]>;

/** Renders of the hardware, shown in the hero of the products that have them. */
export const heroDeviceOf = (slug: string) => HERO[slug];

export function HeroDevice({ slug }: { slug: string }) {
  const h = HERO[slug];
  if (!h) return null;
  const [keys, label] = h;
  return (
    <div className="hdev">
      <div className="hdev-stage">
        <div className="hdev-in">
          {keys.map((k, i) => <img key={k} className={`hd hd${i}`} src={DEV[k]} alt="" loading="eager" />)}
        </div>
        <i className="hdev-floor" />
      </div>
      <span className="s3-label" style={{ position: "static", transform: "none", color: "#E2EAFF" }}>{label}</span>
    </div>
  );
}
