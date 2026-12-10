// Concert crowd silhouette, generated once with a fixed seed so server and client match.

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1600;
const H = 260;

type Person = { x: number; y: number; r: number };
type Arm = { x1: number; y1: number; x2: number; y2: number; w: number; phone: boolean };

function build() {
  const rand = rng(2027);
  const rows: Person[][] = [];
  const arms: Arm[] = [];
  const rowDefs = [
    { y: 150, r: [9, 12], gap: [20, 30] },
    { y: 178, r: [12, 15], gap: [26, 38] },
    { y: 212, r: [15, 20], gap: [34, 50] },
  ];
  for (const d of rowDefs) {
    const row: Person[] = [];
    let x = -20 + rand() * 20;
    while (x < W + 30) {
      const r = d.r[0] + rand() * (d.r[1] - d.r[0]);
      row.push({ x, y: d.y + (rand() - 0.5) * 14, r });
      x += d.gap[0] + rand() * (d.gap[1] - d.gap[0]);
    }
    rows.push(row);
  }
  // raised arms, mostly from the middle and front rows
  for (const row of rows.slice(1)) {
    for (const p of row) {
      if (rand() > 0.16) continue;
      const side = rand() > 0.5 ? 1 : -1;
      const x1 = p.x + side * p.r * 0.9;
      const y1 = p.y + p.r * 1.6;
      arms.push({
        x1,
        y1,
        x2: x1 + side * (4 + rand() * 26),
        y2: p.y - p.r * (3 + rand() * 2.2),
        w: p.r * 0.62,
        phone: rand() > 0.55,
      });
    }
  }
  return { rows, arms };
}

const { rows, arms } = build();

export default function Crowd() {
  return (
    <svg className="crowd" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <radialGradient id="phoneGlow">
          <stop offset="0" stopColor="#ffb3e0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#e8489a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {rows.map((row, ri) => (
        <g key={ri} fill={ri === 0 ? "#1a0d2a" : ri === 1 ? "#0f0719" : "#07030d"}>
          {row.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={p.r} />
              <ellipse cx={p.x} cy={p.y + p.r * 3.1} rx={p.r * 2.3} ry={p.r * 2.4} />
            </g>
          ))}
          {ri === 2 && <rect x={0} y={232} width={W} height={H - 232} />}
        </g>
      ))}
      <g stroke="#07030d" strokeLinecap="round" fill="#07030d">
        {arms.map((a, i) => (
          <g key={i}>
            <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} strokeWidth={a.w} />
            <circle cx={a.x2} cy={a.y2} r={a.w * 0.75} />
            {a.phone && (
              <>
                <circle cx={a.x2} cy={a.y2 - a.w * 1.4} r={a.w * 2} fill="url(#phoneGlow)" opacity={0.6} stroke="none" />
                <rect
                  x={a.x2 - a.w * 0.55}
                  y={a.y2 - a.w * 2.4}
                  width={a.w * 1.1}
                  height={a.w * 1.8}
                  rx={1.5}
                  fill="#ffe6f4"
                  stroke="none"
                />
              </>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}
