import type { ReactNode } from "react";
/** Everything is drawn like an old two-colour print: a flat colour laid slightly out of line with its ink. */
export function Ink({ d, fill, w = 1.5, o = 0.85, t }: { d: string; fill?: string; w?: number; o?: number; t?: string }) {
  return <g transform={t}>{fill && <path d={d} fill={fill} opacity={o} transform="translate(1.700 1.400)" />}<path d={d} fill="none" stroke="var(--ink)" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>;
}
export const Line = ({ d, w = 1.2, c = "var(--ink)", o = 1, t }: { d: string; w?: number; c?: string; o?: number; t?: string }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} transform={t} />;
const n1 = (n: number) => Number(n.toFixed(1));
export const spiral = (cx: number, cy: number, r: number, turns: number, start = 0) => Array.from({ length: Math.round(turns * 18) + 1 }, (_, i) => { const a = start + (i / 18) * Math.PI * 2, q = r * (1 - i / (turns * 18 + 3)); return `${i ? "L" : "M"}${n1(cx + Math.cos(a) * q)} ${n1(cy + Math.sin(a) * q * 0.96)}`; }).join("");
export const blob = (cx: number, cy: number, r: number, k = 0) => { const p = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, q = r * (1 + Math.sin(i * 2.3 + k) * 0.09); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }); return p.map((c, i) => { const m = p[(i + 1) % 9]; return `${i ? "" : `M${n1((c[0] + p[8][0]) / 2)} ${n1((c[1] + p[8][1]) / 2)}`}Q${n1(c[0])} ${n1(c[1])} ${n1((c[0] + m[0]) / 2)} ${n1((c[1] + m[1]) / 2)}`; }).join("") + "Z"; };

export function Lantern({ x, y, s = 1, lit = true }: { x: number; y: number; s?: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lit && <g className="glow"><path d={blob(0, 13, 25)} fill="var(--marigold)" opacity=".2" /><path d={blob(0, 13, 16, 2)} fill="var(--marigold)" opacity=".34" /></g>}
      <Ink d="M-7 5C-9 11-9 17-7 23-2 24 3 24 7 23 9 17 9 11 7 5 2 4-3 4-7 5Z" fill={lit ? "var(--marigold)" : "var(--stone)"} />
      <Ink d="M-8 5C-6-1 6-1 8 5ZM-3 0C-3-5 3-5 3 0M-8 23C-3 25.500 3 25.500 8 23" w={1.4} />
      <Line d="M-2.700 5C-3.500 11-3.500 17-2.700 23.500M2.700 5C3.500 11 3.500 17 2.700 23.500" w={0.9} />
      {lit && <path d="M0 19c-3-2-2-4.500 0-8 2 3.500 3 6 0 8Z" fill="var(--cream)" stroke="var(--berry)" strokeWidth=".9" />}
    </g>
  );
}
export function Snail({ x, y, s = 1, lantern = true, asleep = false, flip = false }: { x: number; y: number; s?: number; lantern?: boolean; asleep?: boolean; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {asleep
        ? <Ink d="M4 80C18 72 34 70 52 70 72 70 88 70 98 74 106 77 104 82 96 82 66 84 32 84 4 80Z" fill="var(--rule)" />
        : <Ink d="M2 81C14 72 30 71 50 71 72 70 88 64 92 50 93 40 99 33 107 36 115 39 113 47 113 54 114 68 107 79 94 81 64 84 30 84 2 81Z" fill="var(--rule)" />}
      {!asleep && <><Line d="M103 36C101 29 99 23 96 17M110 38C112 31 115 26 119 21" w={1.700} /><circle cx="95.500" cy="15.500" r="2.500" fill="var(--ink)" /><circle cx="119.500" cy="19.500" r="2.500" fill="var(--ink)" /><path d="M105 52c2 2 4.500 2 6.500.5" fill="none" stroke="var(--ink)" strokeWidth="1.100" strokeLinecap="round" /><circle cx="103" cy="48" r="2.200" fill="var(--petal)" opacity=".8" /></>}
      <path d={blob(51.500, 44.500, 30, 1)} fill="var(--berry)" opacity=".55" /><path d={blob(52, 45, 18, 3)} fill="var(--marigold)" opacity=".45" />
      <Line d={spiral(50, 43, 30, 3.1, 1.15)} w={1.700} />
      <Line d="M26 27l5 5M37 17l3 6M52 13v6.500M67 18l-3.500 6M77 30l-6 3.500M79 46l-7-.5M22 42l7 .5M25 57l6-3" w={0.9} o={0.7} />
      {lantern && !asleep && <><Line d="M62 17C66-4 78-20 98-23 111-25 119-19 118-10" w={2.200} c="var(--bark)" /><Line d="M62 17C66-4 78-20 98-23 111-25 119-19 118-10" w={1} /><Lantern x={118} y={-5} s={0.95} /></>}
    </g>
  );
}
export function Hare({ x, y, s = 1, flip = false, book = true }: { x: number; y: number; s?: number; flip?: boolean; book?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Ink d="M53 33C52 14 60-6 71-14 77 0 70 22 60 38Z" fill="var(--bark)" o={0.45} />
      <Ink d="M42 31C35 13 38-8 46-19 54-6 55 16 51 33Z" fill="var(--bark)" o={0.6} /><Line d="M46 25C43 12 43 0 46-9" c="var(--petal)" w={2.500} />
      <Ink d="M58 47C78 56 96 74 97 97 98 113 88 121 72 121L38 121C35 112 40 104 38 92 36 80 36 66 41 56Z" fill="var(--bark)" o={0.55} />
      <Ink d="M60 46C62 33 52 27 41 29 31 31 20 40 18 47 17 52 23 56 34 57 46 59 57 57 60 46Z" fill="var(--bark)" o={0.55} />
      <circle cx="37" cy="41" r="2.600" fill="var(--ink)" /><path d="M33.500 36.500c2-2 5-2.300 7-1.200" fill="none" stroke="var(--ink)" strokeWidth="1" strokeLinecap="round" /><Line d="M18 47c1 1.500 2.500 2 4 1.700M22 49c1 2 3 3 6 2.600M27 47.500 13 44M27 50 12 51" w={0.9} />
      <Line d="M57 120C50 104 58 88 76 89M66 121C52 115 38 116 31 121 44 125 58 124 68 121.500" /><path d="M44 62c-3 8-3 16-1 24" stroke="var(--cream)" strokeWidth="5" opacity=".55" fill="none" strokeLinecap="round" />
      <Ink d={blob(98, 110, 8, 2)} fill="var(--cream)" />
      {book && <><Ink d="M-6 74C2 73 9 76 13 81 18 75 25 71 33 71L35 90C27 90 20 93 15 99 9 95 2 93-4 93Z" fill="var(--cream)" o={1} /><Line d="M13 81l2 18M0 79c3 0 6 1 9 3M0 84c4 0 7 1 10 3M19 82c3-3 7-5 11-5.500M19 87c4-3 7-4 12-5" w={0.8} /></>}
      <Ink d="M46 70C39 77 32 82 27 83 23 84 24 89 29 88 38 87 46 83 52 77" fill="var(--bark)" o={0.6} />
    </g>
  );
}
export function Moon({ x, y, r, phase = 0.32 }: { x: number; y: number; r: number; phase?: number }) {
  return <g><circle cx={x} cy={y} r={r * 1.500} fill="var(--moonlight)" opacity=".16" /><circle cx={x + 1.500} cy={y + 1.200} r={r} fill="var(--moonlight)" /><circle cx={x} cy={y} r={r} fill="none" stroke="var(--ink)" strokeWidth="1.300" /><path d={`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}A${r * (1 - phase)} ${r} 0 0 0 ${x} ${y - r}`} fill="var(--ink)" opacity=".13" /><Line d={`M${x - r * 0.45} ${y - r * 0.1}c2-1.500 4-1.500 5.500 0M${x - r * 0.3} ${y + r * 0.42}c3 2 6 2 9 .3`} w={1} o={0.7} /></g>;
}
export function Star({ x, y, r = 4, i = 0 }: { x: number; y: number; r?: number; i?: number }) { return <g className="twinkle" style={{ animationDelay: `${(i * 0.7) % 4}s` }}><Line d={`M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}M${n1(x - r * 0.45)} ${n1(y - r * 0.45)}l${n1(r * 0.9)} ${n1(r * 0.9)}M${n1(x + r * 0.45)} ${n1(y - r * 0.45)}l${n1(-r * 0.9)} ${n1(r * 0.9)}`} c="var(--starlight)" w={1.100} /></g>; }
export function Tree({ x, y, s = 1, bare = false, fill = "var(--moss)" }: { x: number; y: number; s?: number; bare?: boolean; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Ink d="M-8 0C-4-18-6-40-4-62L5-62C4-40 5-18 11 0Z" fill="var(--bark)" />
      <Line d="M-3-50C-14-62-24-68-36-74M3-52C10-68 22-78 34-84M0-62C-2-82 2-96-4-112M-20-66c-6-8-8-14-8-22M20-74c2-8 2-14 0-22M-1-86c8-6 12-12 14-20" w={2} />
      {!bare && <g className="sway">{[[-30, -82, 21], [28, -92, 24], [-4, -112, 27], [-14, -74, 16], [12, -70, 15]].map(([a, b, r], i) => <g key={i}><path d={blob(a + 2, b + 2, r, i)} fill={fill} opacity=".62" /><path d={blob(a, b, r, i)} fill="none" stroke="var(--ink)" strokeWidth="1.200" /><Line d={`M${a - 8} ${b + 2}c2-4 5-4 7 0M${a + 3} ${b - 5}c2-4 5-4 7 0M${a - 1} ${b + 9}c2-4 5-4 7 0`} w={0.9} o={0.7} /></g>)}</g>}
    </g>
  );
}
export const Small = ({ children, box = "0 0 100 100", className = "h-24 w-24" }: { children: ReactNode; box?: string; className?: string }) => <svg viewBox={box} className={className} aria-hidden="true" style={{ overflow: "visible" }}>{children}</svg>;
