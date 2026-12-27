"use client";
import { useSyncExternalStore } from "react";
import { hourOf, seasonOf, type Hour, type Season } from "@/lib/season";
import { useSettings } from "@/lib/db";
import { Hare, Ink, Lantern, Line, Moon, Snail, Star, Tree, blob } from "./ink";
import { Leaf } from "./Vines";

let clock = 0;
const tick = (l: () => void) => { const t = setInterval(l, 60000); return () => clearInterval(t); };
/** The local time, to the minute. Null while the page is being built, when nobody's evening is known. */
export function useNow(): Date | null {
  const t = useSyncExternalStore(tick, () => { const n = Math.floor(Date.now() / 60000) * 60000; if (n !== clock) clock = n; return clock; }, () => 0);
  return t ? new Date(t) : null;
}
const watchTheme = (l: () => void) => { const m = new MutationObserver(l); m.observe(document.documentElement, { attributeFilter: ["data-theme"] }); return () => m.disconnect(); };
export const useDark = () => useSyncExternalStore(watchTheme, () => document.documentElement.dataset.theme === "dark", () => false);
type Sky = Record<"--sky1" | "--sky2" | "--sky3" | "--far" | "--mid" | "--near" | "--moonlight" | "--starlight", string>;
const skies: Record<Hour, Sky> = {
  dawn: { "--sky1": "#c9d6e6", "--sky2": "#ecd3cb", "--sky3": "#f6e3bd", "--far": "#b3c3bd", "--mid": "#9db598", "--near": "#86a37a", "--moonlight": "#fbf3d8", "--starlight": "#f7edcf" },
  day: { "--sky1": "#b7ccd0", "--sky2": "#d3dcc9", "--sky3": "#f3e3b4", "--far": "#a9bfae", "--mid": "#93ad84", "--near": "#7c9b69", "--moonlight": "#f3cf6e", "--starlight": "#c7dbe6" },
  dusk: { "--sky1": "#7f8fb5", "--sky2": "#c7a3b4", "--sky3": "#eec48f", "--far": "#8895a6", "--mid": "#758d80", "--near": "#64805f", "--moonlight": "#fbeec0", "--starlight": "#fdf3cf" },
  night: { "--sky1": "#1b2c52", "--sky2": "#2a4170", "--sky3": "#46618f", "--far": "#33496f", "--mid": "#2c4a55", "--near": "#2f5146", "--moonlight": "#f6ecc4", "--starlight": "#f6ecc4" },
};
const leafFill: Record<Season, string> = { advent: "#7a7f6d", christmas: "#4f7a5c", lent: "#8d9a7a", easter: "#8fb56e", pentecost: "#6f9a55", ordinary: "#5f8a52" };

function Plants({ season }: { season: Season }) {
  const spots = [62, 104, 150, 214, 268, 474, 530, 588, 700, 752];
  return <g>{spots.map((x, i) => {
    const y = 250 + ((i * 37) % 26), h = 16 + ((i * 13) % 12);
    const stem = <Line d={`M${x} ${y}C${x - 2} ${y - h * 0.5} ${x + 2} ${y - h * 0.7} ${x} ${y - h}`} w={1.300} />;
    if (season === "advent") return <g key={x}>{stem}<Line d={`M${x} ${y - h * 0.5}l6-6M${x} ${y - h * 0.7}l-6-5M${x} ${y - h}l4-5`} /></g>;
    if (season === "christmas") return <g key={x} transform={`translate(${x} ${y}) rotate(${(i * 23) % 20 - 10}) scale(${1.1 + (i % 3) * 0.15})`}>{[1, -1].map((s) => <g key={s} transform={`scale(${s} 1) rotate(-14)`}><Ink d="M0 0C2-4 4-4 6-3 6-7 9-7 11-5 12-8 15-8 21-9 18-5 17-2 14-2 14 1 11 2 9 1 7 4 3 3 0 0Z" fill={s > 0 ? "#4f7a5c" : "#5f8a5f"} w={1} /><Line d="M1-1 17-7" w={0.7} /></g>)}{[[-2.500, 1], [2.500, 1.500], [0, -2.500]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="2.500" fill="var(--berry)" stroke="var(--ink)" strokeWidth=".8" />)}</g>;
    if (season === "lent") return <g key={x} className="sway">{stem}<Ink d={`M${x} ${y - h}c-6 1-8-5-3-7 1 3 3 3 5 0 5 2 3 8-2 7Z`} fill="#8b77b5" /></g>;
    if (season === "easter") return <g key={x} className="sway">{stem}<Leaf x={x} y={y - 3} r={-50} s={0.5} /><Ink d={`M${x} ${y - h}c-7-2-7-11-4-14l4 4 4-4c4 4 3 12-4 14Z`} fill={i % 3 ? "#f3d06a" : "#f7f1dd"} o={1} /></g>;
    if (season === "pentecost") return <g key={x} className="sway">{stem}<Ink d={blob(x, y - h - 4, 7, i)} fill="#c9493f" /><circle cx={x} cy={y - h - 4} r="2" fill="var(--ink)" /></g>;
    return <g key={x} className="sway">{stem}<Leaf x={x} y={y - 4} r={-30} s={0.55} />{i % 2 ? <g>{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={x} cy={y - h - 5} rx="1.900" ry="4" transform={`rotate(${a} ${x} ${y - h})`} fill="#fbf7e6" stroke="var(--ink)" strokeWidth=".7" />)}<circle cx={x} cy={y - h} r="2.300" fill="var(--marigold)" stroke="var(--ink)" strokeWidth=".7" /></g> : <Leaf x={x} y={y - h + 2} r={-80} s={0.6} />}</g>;
  })}</g>;
}
/** The garden on the Today page. The sky follows the clock and the plants follow the church year. */
export function Garden({ resting = false, className = "" }: { resting?: boolean; className?: string }) {
  const { calendar } = useSettings();
  const now = useNow(), night = useDark();
  const hour = night ? "night" : now ? hourOf(now) : "dusk", season = now ? seasonOf(now, calendar) : "ordinary";
  const dark = hour === "night", bare = season === "advent" || season === "christmas";
  const style = { ...skies[hour], "--ink": dark ? "#dfe6e2" : "#1e2a3a", "--moss": leafFill[season], "--rule": dark ? "#8fa4a0" : "#c5cdb4", "--bark": dark ? "#a08a6c" : "#7a6248", "--berry": dark ? "#d8788c" : "#a63d57", "--marigold": "#edb94f", "--cream": dark ? "#e9dcae" : "#f8f3e2", "--petal": "#e9b9c0" } as React.CSSProperties;
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="xMaxYMax slice" className={`block w-full ${className}`} style={style} aria-hidden="true" data-hour={hour} data-season={season}>
      <rect width="800" height="300" fill="var(--sky3)" />
      <path d="M0 0H800V128C690 142 610 116 480 134 350 150 220 118 0 140Z" fill="var(--sky2)" /><path d="M0 0H800V64C660 82 560 52 420 72 280 90 150 58 0 78Z" fill="var(--sky1)" />
      {(dark || hour === "dusk") && [[60, 34], [128, 62], [212, 26], [300, 54], [372, 22], [452, 44], [700, 30], [752, 66], [250, 88], [90, 100]].map(([x, y], i) => <Star key={i} x={x} y={y} i={i} r={i % 3 ? 3 : 4.500} />)}
      {hour === "day" ? <g><circle cx="600" cy="58" r="22" fill="var(--moonlight)" /><circle cx="598.500" cy="57" r="22" fill="none" stroke="var(--ink)" strokeWidth="1.300" />{Array.from({ length: 12 }, (_, i) => <Line key={i} d="M0-28V-37" w={1.400} t={`translate(598.500 57) rotate(${i * 30})`} />)}</g> : <Moon x={600} y={hour === "dawn" ? 88 : 60} r={24} phase={0.4} />}
      <g className="drift">{(hour === "day" || hour === "dawn" ? [[150, 46], [420, 34]] : [[480, 92]]).map(([x, y], i) => <Ink key={i} d={`M${x} ${y}c-12 0-12-12 0-12 2-9 17-10 20-2 8-5 18 0 16 7 9 0 9 7 0 7Z`} fill="var(--cream)" o={0.6} w={1} />)}</g>
      <path d="M0 176C90 140 170 168 260 156 370 140 440 172 560 152 660 138 730 160 800 150V300H0Z" fill="var(--far)" /><Line d="M0 176C90 140 170 168 260 156 370 140 440 172 560 152 660 138 730 160 800 150" w={1} o={0.7} />
      <g transform="translate(326 154)"><Ink d="M0 0V-20L10-31 20-20V0ZM20 0V-13H48V0" fill="var(--cream)" /><Line d="M10-31V-42M6.500-38H13.500M20-13 24-19H44L48-13" /><rect x="7.500" y="-15" width="5" height="8" fill="var(--marigold)" stroke="var(--ink)" strokeWidth=".9" /><rect x="31" y="-8.500" width="4.500" height="5" fill="var(--marigold)" stroke="var(--ink)" strokeWidth=".8" /></g>
      <path d="M0 212C110 184 200 206 330 196 450 186 600 212 800 188V300H0Z" fill="var(--mid)" /><Line d="M0 212C110 184 200 206 330 196 450 186 600 212 800 188" w={1.100} o={0.8} />
      <Line d="M336 158C346 170 330 178 344 190 362 204 400 208 398 226 396 248 340 262 330 300" w={9} c="var(--cream)" o={0.65} /><Line d="M331 160C341 171 325 179 339 192 357 206 392 211 390 227 388 246 334 260 320 300M341 157C351 169 335 177 349 188 367 202 407 206 406 226 405 250 349 264 342 300" w={0.9} o={0.6} />
      <Tree x={690} y={246} s={1.250} bare={bare} /><Tree x={118} y={222} s={0.8} bare={bare} />
      <path d="M0 252C130 226 250 252 390 246 540 238 650 262 800 238V300H0Z" fill="var(--near)" opacity=".85" /><Line d="M0 252C130 226 250 252 390 246 540 238 650 262 800 238" o={0.8} />
      <Plants season={season} />
      {(dark || hour === "dusk") && <Lantern x={656} y={158} s={0.75} />}{(dark || hour === "dusk") && <Line d="M656 156V150" w={1} />}
      <Hare x={606} y={170} s={0.74} />
      <g className={resting ? "" : "creep"}><Snail x={452} y={214} s={0.78} asleep={resting} lantern={!resting} /></g>
      {resting && <g><Line d="M432 292V232" w={2} /><Line d="M432 232c4-6 12-6 13 1" w={1.600} /><Lantern x={445} y={236} s={0.8} /></g>}
      <path d="M0 301V291C60 283 96 296 150 291 214 284 250 297 318 292 380 287 420 298 486 291 548 285 590 297 650 292 706 286 752 297 800 289V301Z" fill="var(--page)" />
    </svg>
  );
}
