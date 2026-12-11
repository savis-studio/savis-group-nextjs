import graphics from "@/data/mockup/graphics.json";

const DEV = graphics.dev as Record<string, string>;
const HERO = graphics.heroDev as unknown as Record<string, [string[], string]>;

/** Renders of the hardware, shown in the hero of the products that have them. */
export const heroDeviceOf = (slug: string) => HERO[slug];

/** Hardware renders with a caption. `slug` picks a product's renders; `device` gives them directly ([keys, caption]). */
export function HeroDevice({ slug, device }: { slug?: string; device?: [string[], string] }) {
  const h = device ?? (slug ? HERO[slug] : undefined);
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
