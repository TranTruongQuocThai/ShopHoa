/** Hình minh họa vẽ bằng SVG, dùng khi sản phẩm chưa có ảnh thật. */
const PALETTES: Record<string, { bg: string; petals: string[]; core: string }> = {
  pink: { bg: "#fbeaf0", petals: ["#ee9db9", "#f6c3d3", "#dc7198"], core: "#f7dc8b" },
  red: { bg: "#f9e9e4", petals: ["#c9364a", "#e0606b", "#a82439"], core: "#f3c66b" },
  yellow: { bg: "#fbf4d9", petals: ["#f2bf3a", "#f8d66f", "#e8a52b"], core: "#8a5a2b" },
  purple: { bg: "#f0ebf7", petals: ["#a686cd", "#c9b3e3", "#8763b3"], core: "#f5e3a1" },
  peach: { bg: "#fdeee2", petals: ["#f3a071", "#f9c4a0", "#e87f55"], core: "#fbe6a5" },
  white: { bg: "#e9f0de", petals: ["#ffffff", "#f7f5e6", "#eef2dd"], core: "#e6cd6c" },
  green: { bg: "#eef4e0", petals: ["#a9c56d", "#c8db98", "#86a84e"], core: "#e9efb5" },
};
const LEAVES = ["#4d7433", "#6f9450", "#3c5f28", "#8fae6c"];

function random(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;

type Pal = (typeof PALETTES)[string];

function Flower({ x, y, r, kind, tone, pal }: { x: number; y: number; r: number; kind: number; tone: number; pal: Pal }) {
  const fill = pal.petals[tone % 3];
  const inner = pal.petals[(tone + 2) % 3];
  const ring = (n: number, dist: number, rx: number, ry: number, color: string, turn = 0) =>
    Array.from({ length: n }, (_, i) => (
      <ellipse key={`${dist}-${i}`} cx={0} cy={r1(-r * dist)} rx={r1(r * rx)} ry={r1(r * ry)} fill={color}
        stroke="#24401a" strokeOpacity={0.12} transform={`rotate(${r1((360 / n) * i + turn)})`} />
    ));
  return (
    <g transform={`translate(${r1(x)} ${r1(y)})`}>
      {kind === 0 && <>{ring(12, 0.62, 0.17, 0.4, fill)}<circle r={r1(r * 0.3)} fill={pal.core} /></>}
      {kind === 1 && <>{ring(6, 0.5, 0.42, 0.48, fill)}{ring(5, 0.28, 0.34, 0.36, inner, 20)}{ring(3, 0.12, 0.2, 0.22, fill, 50)}<circle r={r1(r * 0.12)} fill={inner} /></>}
      {kind === 2 && <>{ring(5, 0.52, 0.36, 0.46, fill)}<circle r={r1(r * 0.18)} fill={pal.core} /></>}
      {kind === 3 && <>{ring(9, 0.6, 0.24, 0.4, fill)}{ring(7, 0.38, 0.22, 0.32, inner, 15)}{ring(5, 0.18, 0.16, 0.22, fill, 40)}</>}
    </g>
  );
}

const Leaf = ({ x, y, len, turn, color }: { x: number; y: number; len: number; turn: number; color: string }) => (
  <path d={`M0 0 Q${r1(len * 0.32)} ${r1(-len * 0.5)} 0 ${r1(-len)} Q${r1(-len * 0.32)} ${r1(-len * 0.5)} 0 0`}
    fill={color} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(turn)})`} />
);

export function FlowerArt({ art, seed, className }: { art: string; seed: string; className?: string }) {
  const [form, color] = art.split(":");
  const pal = PALETTES[color] ?? PALETTES.green;
  const rnd = random(seed);
  const back: React.ReactNode[] = [];
  const mid: React.ReactNode[] = [];
  const front: React.ReactNode[] = [];

  const dome = (cx: number, cy: number, w: number, h: number, size: number, rows: number[]) => {
    for (let i = 0; i < 16; i++) {
      const a = -100 + (200 / 15) * i;
      back.push(<Leaf key={`l${cy}-${i}`} x={cx + Math.sin((a * Math.PI) / 180) * w * 0.55} y={cy - Math.cos((a * Math.PI) / 180) * h * 0.5}
        len={70 + rnd() * 35} turn={a} color={LEAVES[i % 4]} />);
    }
    rows.forEach((n, row) => {
      const t = rows.length === 1 ? 0.5 : row / (rows.length - 1);
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        const spread = w * (0.5 + 0.4 * Math.sin(Math.PI * (0.25 + t * 0.6)));
        mid.push(<Flower key={`f${cy}-${row}-${i}`} x={cx + u * spread + (rnd() - 0.5) * 10}
          y={cy - h * (1 - t) * 0.85 + Math.abs(u) * 26 + (rnd() - 0.5) * 10} r={size * (0.85 + rnd() * 0.35)}
          kind={Math.floor(rnd() * 4)} tone={Math.floor(rnd() * 3)} pal={pal} />);
      }
    });
  };

  if (form === "basket") {
    dome(200, 235, 110, 125, 40, [3, 4, 5]);
    front.push(<path key="b" d="M95 245 H305 L286 345 H114 Z" fill="#c69c6d" />, <path key="b2" d="M95 245 H305 L301 266 H99 Z" fill="#a97d50" />,
      ...[285, 305, 325].map((y) => <path key={y} d={`M${104 + (y - 285) / 5} ${y} H${296 - (y - 285) / 5}`} stroke="#a97d50" strokeWidth={4} strokeDasharray="14 8" />));
  } else if (form === "stand") {
    back.push(<path key="s" d="M200 190 L140 385 M200 190 L260 385 M165 310 H235" stroke="#8a6844" strokeWidth={9} strokeLinecap="round" />);
    dome(200, 160, 105, 95, 34, [3, 5, 4]);
    dome(200, 275, 66, 50, 26, [3, 4]);
  } else if (form === "wreath") {
    back.push(<path key="s" d="M200 90 L130 385 M200 90 L270 385" stroke="#8a6844" strokeWidth={8} strokeLinecap="round" />);
    for (let i = 0; i < 28; i++) back.push(<Leaf key={i} x={200 + Math.sin(i * 0.2244) * 100} y={185 - Math.cos(i * 0.2244) * 100} len={62} turn={i * 12.86 + (i % 2 ? 28 : -20)} color={LEAVES[i % 4]} />);
    for (let i = 0; i < 14; i++) mid.push(<Flower key={i} x={200 + Math.sin(i * 0.4488) * 100} y={185 - Math.cos(i * 0.4488) * 100} r={29 + rnd() * 7} kind={i % 2 ? 0 : 1} tone={i} pal={pal} />);
  } else if (form === "orchid") {
    for (const [i, side] of [-1, 1, -1].entries()) {
      const top = 75 + i * 50, reach = 105 - i * 15;
      back.push(<path key={`s${i}`} d={`M200 300 Q200 ${top - 30} ${200 + side * reach} ${top + 45}`} fill="none" stroke="#6f9450" strokeWidth={5} />);
      for (let k = 0; k < 6; k++) {
        const t = 0.42 + k * 0.116;
        mid.push(<Flower key={`${i}-${k}`} x={200 + side * reach * t * t} y={(1 - t) ** 2 * 300 + 2 * (1 - t) * t * (top - 30) + t * t * (top + 45)} r={27 - k * 1.5} kind={2} tone={i + k} pal={pal} />);
      }
    }
    for (const a of [-75, -45, 45, 75]) front.push(<Leaf key={a} x={200} y={302} len={95} turn={a} color={LEAVES[Math.abs(a) > 50 ? 0 : 1]} />);
    front.push(<path key="p" d="M140 295 H260 L246 372 H154 Z" fill="#ffffff" stroke="#dde5d2" strokeWidth={2} />);
  } else if (form === "succulent") {
    const spots: [number, number, number][] = [[140, 205, 58], [255, 200, 64], [200, 238, 56]];
    spots.forEach(([x, y, r], i) => mid.push(<Flower key={i} x={x} y={y} r={r} kind={3} tone={i} pal={i === 1 ? PALETTES.green : pal} />));
    front.push(<path key="p" d="M85 250 H315 L292 345 H108 Z" fill="#d9cdb8" />, <path key="p2" d="M85 250 H315 L311 268 H89 Z" fill="#c4b497" />);
  } else {
    back.push(<path key="w0" d="M200 372 L62 178 L120 120 L200 90 L280 120 L338 178 Z" fill="#fff" fillOpacity={0.75} />);
    dome(200, 205, 100, 118, 42, [3, 5, 4]);
    front.push(<path key="w1" d="M70 205 Q140 262 200 262 Q260 262 330 205 L222 352 L236 385 H164 L178 352 Z" fill="#e5eed3" />,
      <path key="w2" d="M70 205 Q150 275 215 262 L190 352 L178 352 Z" fill="#fff" fillOpacity={0.6} />,
      <path key="w3" d="M200 345 Q160 315 150 340 Q155 362 200 348 Q240 362 250 340 Q240 315 200 345 M200 345 L180 388 M200 345 L222 388" fill={pal.petals[2]} stroke={pal.petals[2]} strokeWidth={6} />);
  }
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <rect width="400" height="400" fill={pal.bg} />
      {back}{mid}{front}
    </svg>
  );
}
