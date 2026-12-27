// Pictures of every screen, for looking at. node tests/shots.mjs <folder> <phone|desktop> [light|dark] [names...]
import fs from "node:fs";
import { chromium } from "playwright";
const [dir, size = "phone", theme = "light", ...only] = process.argv.slice(2), base = process.env.BASE ?? "http://localhost:3111";
const pages = { today: "/", start: "/start", bible: "/bible", chapter: "/bible?b=MRK&c=1", search: "/bible?q=lantern", plans: "/plans", plan: "/plan?id=starting-again", day: "/plan?id=enough&day=2", maker: "/plan-maker", journal: "/journal", prayers: "/prayers", wordless: "/wordless", margins: "/margins", library: "/library", questions: "/questions", essay: "/essay?id=suffering", study: "/study", sheet: "/study?p=starting-again&d=3", how: "/how-to-read", shelf: "/shelf", listen: "/listen", voices: "/voices", help: "/help", settings: "/settings", about: "/about", missing: "/nowhere" };
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
const names = only.length ? only : Object.keys(pages);
const problems = [];
await Promise.all([0, 1, 2, 3].map(async (n) => {
  const c = await b.newContext({ viewport: size === "phone" ? { width: 390, height: 844 } : { width: 1366, height: 860 }, deviceScaleFactor: 1, isMobile: size === "phone", hasTouch: size === "phone", colorScheme: theme, serviceWorkers: "block" });
  const p = await c.newPage(); let at = "";
  p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) problems.push(`${at}: ${m.text().slice(0, 300)}`); }); p.on("pageerror", (e) => problems.push(`${at}: ${e.message.slice(0, 300)}`));
  for (const name of names.filter((_, i) => i % 4 === n)) {
    at = name; await p.goto(base + pages[name]); await p.waitForTimeout(900);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) problems.push(`${name}: ${wide}px too wide`);
    await p.screenshot({ path: `${dir}/${size}-${theme}-${name}.png` });
  }
}));
await b.close(); console.log(problems.length ? problems.join("\n") : `${names.length} screens, no errors`);
