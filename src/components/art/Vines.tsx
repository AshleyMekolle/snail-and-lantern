/** Deterministic wobble, so the server and the browser draw the same leaf. */
const rnd = (n: number) => { const x = Math.sin(n * 91.7 + 4.1) * 10000; return x - Math.floor(x); };
const f = (n: number) => Number(n.toFixed(1));

/** One leaf, flat colour printed a little off its ink line. */
export function Leaf({ x, y, r, s = 1, fill = "var(--moss)" }: { x: number; y: number; r: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(s * 10) / 10})`}>
      <path d="M1.500 1.500C4-5.500 11-8 18.500-5 16 3 8.500 6.500 1.500 1.500Z" fill={fill} opacity=".75" />
      <path d="M0 0C3-7 10-9.500 17-6.500 14.500 1.500 7 5 0 0ZM1.500-.8C6-2.300 10-4 14-5.500" fill="none" stroke="var(--ink)" strokeWidth="1.100" strokeLinecap="round" />
    </g>
  );
}
/** A climbing vine, for the left margin on wide screens. The menu hangs on it. */
export function NavVine() {
  const pts = Array.from({ length: 60 }, (_, i) => ({ y: 1000 - i * 18, x: 30 + Math.sin(i / 3.1) * 11 + Math.sin(i / 1.3) * 2.5 }));
  const d = pts.map((p, i) => (i ? `L${f(p.x)} ${f(p.y)}` : `M${f(p.x)} ${p.y}`)).join("");
  return (
    <svg className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-20 lg:block" viewBox="0 0 80 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={d} fill="none" stroke="var(--moss)" strokeWidth="4.500" strokeLinecap="round" opacity=".45" transform="translate(1.500 1)" />
      <path d={d} fill="none" stroke="var(--ink)" strokeWidth="1.500" strokeLinecap="round" />
      {pts.filter((_, i) => i % 2 === 1).map((p, i) => <Leaf key={i} x={p.x} y={p.y} r={i % 2 ? -28 - rnd(i) * 30 : 200 + rnd(i) * 35} s={0.75 + rnd(i + 9) * 0.5} />)}
      {pts.filter((_, i) => i % 9 === 5).map((p, i) => (
        <g key={i} transform={`translate(${f(p.x + (i % 2 ? 13 : -12))} ${f(p.y)})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-4.600" rx="2.800" ry="4.200" transform={`rotate(${a})`} fill="var(--petal)" stroke="var(--ink)" strokeWidth=".8" />)}
          <circle r="2" fill="var(--marigold)" stroke="var(--ink)" strokeWidth=".7" />
        </g>
      ))}
    </svg>
  );
}
/** The top of a garden wall, with ivy, along the bottom of a phone. */
export function WallTop() {
  return (
    <svg className="pointer-events-none block h-7 w-full lg:hidden" viewBox="0 0 390 28" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M-200 28V14c28-3 41 2 66 0s44-4 66-1 40 2 68 0 38-3 62-1 47 3 70 0 45-1 66 1 40-3 64-1 47 2 70 0 60 2 258 0v16Z" fill="var(--wall)" />
      <path d="M-200 14c28-3 41 2 66 0s44-4 66-1 40 2 68 0 38-3 62-1 47 3 70 0 45-1 66 1 40-3 64-1 47 2 70 0 60 2 258 0" fill="none" stroke="var(--ink)" strokeWidth="1.300" />
      {[8, 26, 47, 300, 322, 341, 366, 384].map((x, i) => <Leaf key={x} x={x} y={13 + rnd(i) * 5} r={rnd(i + 3) * 360} s={0.7 + rnd(i) * 0.35} />)}
    </svg>
  );
}
