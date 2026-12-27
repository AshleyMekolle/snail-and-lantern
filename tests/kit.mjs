import { chromium } from "playwright";
export const base = process.env.BASE ?? "http://localhost:3111";
export const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, desktop = { viewport: { width: 1366, height: 860 } };
let browser; const jobs = [];
export const test = (name, fn) => jobs.push([name, fn]);
export function ok(v, what) { if (!v) throw new Error(what); }
export function same(a, b, what = "") { if (a !== b) throw new Error(`${what} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
export async function fresh(opts = desktop, extra = {}) {
  const c = await browser.newContext({ serviceWorkers: "block", ...opts, ...extra }); c.setDefaultTimeout(9000);
  c.on("weberror", (e) => { throw e.error(); });
  const p = await c.newPage(); return { c, p, go: async (u) => { await p.goto(base + u); await p.waitForLoadState("load"); } };
}
/** Drags a real selection from a word in one place to a word in another, then lets go. */
export async function select(p, from, to, touch) {
  await p.waitForFunction(({ from, to }) => [from, to].every(([k]) => document.querySelector(`[data-k$="|${k}"]`)), { from, to });
  await p.evaluate(({ from, to }) => {
    const spot = ([k, word], end) => { for (const s of document.querySelectorAll(`[data-k$="|${k}"]`)) { const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode()); ) { const i = n.data.indexOf(word); if (i >= 0) return [n, end ? i + word.length : i]; } } throw new Error(`${word} is not in ${k}`); };
    const a = spot(from, false), b = spot(to, true), r = document.createRange(); r.setStart(...a); r.setEnd(...b);
    a[0].parentElement.scrollIntoView({ block: "center" }); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }, { from, to });
  if (!touch) await p.evaluate(() => { document.dispatchEvent(new PointerEvent("pointerup", { pointerType: "mouse", bubbles: true })); });
  await p.getByRole("toolbar", { name: "Mark these words" }).waitFor();
}
export const marked = (p) => p.evaluate(() => [...document.querySelectorAll("[data-a]")].map((e) => e.textContent).join(""));
export const kept = (p, store) => p.evaluate((store) => new Promise((yes, no) => { const r = indexedDB.open("snail-and-lantern"); r.onerror = () => no(r.error); r.onsuccess = () => { const q = r.result.transaction(store).objectStore(store).getAll(); q.onsuccess = () => { r.result.close(); yes(q.result); }; }; }), store);
export async function until(fn, what, ms = 6000) { const end = Date.now() + ms; let last; while (Date.now() < end) { last = await fn(); if (last) return last; await new Promise((r) => setTimeout(r, 80)); } throw new Error(`${what} never happened`); }
export async function run(part, atOnce = 3) {
  browser = await chromium.launch({ channel: "msedge" }); let bad = 0; const queue = jobs.filter(([n]) => !process.env.ONLY || n.includes(process.env.ONLY));
  await Promise.all(Array.from({ length: atOnce }, async () => { for (let j; (j = queue.shift()); ) { const t = Date.now(); try { await j[1](); console.log(`ok    ${part}: ${j[0]} (${((Date.now() - t) / 1000).toFixed(1)}s)`); } catch (e) { bad++; console.log(`FAIL  ${part}: ${j[0]}\n      ${String(e.message).split("\n").slice(0, 6).join("\n      ")}`); } } }));
  await browser.close(); process.exit(bad ? 1 : 0);
}
