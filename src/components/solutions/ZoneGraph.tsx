/** Network zones from the Internet to the secure zone, separated by firewalls. The mockup's systemArch() as a component. */
export function ZoneGraph({ zones, name }: { zones: Array<[title: string, items: string[]]>; name: string }) {
  const n = zones.length;
  if (!n) return null;
  const W = 1120, gap = 40, H = 300;
  const zw = (W - 40 - (n - 1) * gap) / n;
  const col = ["#3D8BFF", "#A85F00", "#00A8E8", "#00A86B", "#B18CFF"];
  return (
    <figure className="zg">
      <div className="ag-scroll" role="region" tabIndex={0} aria-label="System architecture">
        <svg className="ag-svg zg-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Network zones for ${name}`}>
          {zones.map(([title, items], i) => {
            const x = 20 + i * (zw + gap);
            return (
              <g key={title}>
                <g className="zg-z" style={{ ["--c" as string]: col[i % 5] }}>
                  <rect x={x} y="40" width={zw} height={H - 70} rx="16" />
                  <text className="zg-t" x={x + zw / 2} y="68">{title.toUpperCase()}</text>
                  {items.slice(0, 4).map((t, k) => (
                    <g key={t} className="zg-i">
                      <rect x={x + 12} y={84 + k * 46} width={zw - 24} height="36" rx="9" />
                      <text x={x + zw / 2} y={84 + k * 46 + 22.5}>{t.length > 24 ? t.slice(0, 22) + "…" : t}</text>
                    </g>
                  ))}
                </g>
                {i < n - 1 && (
                  <>
                    <g className="zg-fw">
                      <rect x={x + zw + gap / 2 - 7} y="60" width="14" height={H - 110} rx="4" />
                      <text x={x + zw + gap / 2} y={H - 24}>FW</text>
                    </g>
                    <circle className="zg-pk" r="5">
                      <animateMotion dur={`${2 + i * 0.3}s`} repeatCount="indefinite" path={`M${x + zw - 6} ${H / 2} L${x + zw + gap + 6} ${H / 2}`} />
                    </circle>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>System architecture: network zones from the Internet to the secure zone, separated by firewalls (FW).</figcaption>
    </figure>
  );
}
