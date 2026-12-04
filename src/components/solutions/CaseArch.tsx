const USERS = '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="7" r="2.8"/><path d="M16 13.2c2.6.2 4.6 1.8 5.5 4.8"/>';
const SHIELD = '<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>';

const cut = (t: string) => (t.length > 34 ? `${t.slice(0, 32)}…` : t);

/**
 * The three-column drawing of a case study (from the mockup): who is served on the left, what SAVIS delivers in the
 * middle, the systems it connects on the right. `arch` is [[left title, items], [middle title, modules], [right title, items]].
 */
export function CaseArch({ arch, client }: { arch: Array<[string, string[]]>; client: string }) {
  const [L, C, R] = arch;
  const W = 1120;
  const H = Math.max(300, Math.max(L[1].length, R[1].length) * 62 + 110);
  const [lx, lw, cx, cw, rx, rw] = [20, 300, 390, 340, 800, 300];
  const ys = (n: number) => {
    const h = 46, g = 14, tot = n * h + (n - 1) * g, y0 = 60 + (H - 60 - 30 - tot) / 2;
    return Array.from({ length: n }, (_, i) => y0 + i * (h + g));
  };
  const ly = ys(L[1].length), ry = ys(R[1].length);
  const [cy, ch] = [60, H - 90];
  const link = (key: string, x1: number, y1: number, x2: number, y2: number, delay: number) => {
    const m = (x1 + x2) / 2;
    const d = `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
    return <g key={key}><path className="ag-l" d={d} /><path className="ag-f" d={d} style={{ animationDelay: `${delay.toFixed(1)}s` }} /></g>;
  };
  const box = (x: number, y: number, w: number, label: string, cls: string, icon: string) => (
    <g key={`${cls}-${label}`} className={`ag-n ${cls}`}>
      <rect x={x} y={y} width={w} height={46} rx="12" />
      <g transform={`translate(${x + 12} ${y + 12})`} className="ag-i">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: icon }} />
      </g>
      <text x={x + 44} y={y + 27.5}>{cut(label)}</text>
    </g>
  );
  const mods = C[1].slice(0, 6);
  return (
    <figure className="ag">
      <div className="ag-scroll" role="region" tabIndex={0} aria-label="Solution architecture">
        <svg className="ag-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Solution architecture for ${client}`}>
          <text className="ag-h" x={lx + lw / 2} y="36">{L[0].toUpperCase()}</text>
          <text className="ag-h" x={cx + cw / 2} y="36">DELIVERED BY SAVIS</text>
          <text className="ag-h" x={rx + rw / 2} y="36">{R[0].toUpperCase()}</text>
          {ly.map((y, i) => link(`l${i}`, lx + lw, y + 23, cx, cy + (ch * (i + 1)) / (L[1].length + 1), i * 0.2))}
          {ry.map((y, i) => link(`r${i}`, cx + cw, cy + (ch * (i + 1)) / (R[1].length + 1), rx, y + 23, 0.6 + i * 0.2))}
          {L[1].map((t, i) => box(lx, ly[i], lw, t, "u", USERS))}
          <g className="ag-p">
            <rect x={cx} y={cy} width={cw} height={ch} rx="18" />
            <text className="ag-pt" x={cx + cw / 2} y={cy + 36}>{C[0].length > 30 ? `${C[0].slice(0, 28)}…` : C[0]}</text>
            {mods.map((m, i, a) => {
              const hh = Math.min(40, (ch - 80) / a.length - 8);
              const yy = cy + 66 + i * ((ch - 80) / a.length);
              return (
                <g key={m} className="ag-m">
                  <rect x={cx + 18} y={yy} width={cw - 36} height={hh} rx="8" />
                  <text x={cx + cw / 2} y={yy + hh / 2 + 4.5}>{cut(m)}</text>
                </g>
              );
            })}
          </g>
          {R[1].map((t, i) => box(rx, ry[i], rw, t, "k", SHIELD))}
        </svg>
      </div>
      <figcaption>Simplified solution architecture. Detailed design available under NDA.</figcaption>
    </figure>
  );
}
