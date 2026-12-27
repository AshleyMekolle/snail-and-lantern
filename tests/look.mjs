// Contrast, names on controls, overflow and headings on every page, light and dark, phone and desktop. node tests/look.mjs phone|desktop
import { desktop, fresh, phone, run, same, test, until } from "./kit.mjs";
const size = process.argv[2] ?? "phone", pages = ["/", "/start", "/bible", "/bible?b=PSA&c=23", "/bible?q=mercy", "/plans", "/plan?id=enough", "/plan?id=enough&day=2", "/plan-maker", "/journal", "/prayers", "/wordless", "/margins", "/library", "/questions", "/essay?id=doubt", "/study", "/study?p=enough&d=2", "/how-to-read", "/shelf", "/listen", "/voices", "/help", "/settings", "/about", "/nowhere"];
const check = () => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const out = [], seen = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) {
    if (!n.data.trim()) continue; const e = n.parentElement; if (e.closest("svg,script,style,template") || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; if (e.closest(":disabled")) continue; const s = getComputedStyle(e), box = e.getBoundingClientRect(); if (box.width < 3) continue;
    const layers = []; for (let x = e; x; x = x.parentElement) { const c = rgba(getComputedStyle(x).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] === 1) break; } let bg = [255, 255, 255, 1]; for (const l of layers.reverse()) bg = over(l, bg);
    const fg = over(rgba(s.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), px = parseFloat(s.fontSize), big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700); if (ratio < (big ? 3 : 4.5)) { const k = `${ratio.toFixed(2)} "${n.data.trim().slice(0, 30)}"`; if (!seen.has(k)) { seen.add(k); out.push(k); } }
  }
  for (const c of document.querySelectorAll("button,a,input,select,textarea")) { if (!c.checkVisibility() || c.type === "file") continue; const name = c.getAttribute("aria-label") || c.labels?.[0]?.textContent.trim() || c.textContent.trim(); if (!name) out.push(`no name: ${c.outerHTML.slice(0, 90)}`); const r = c.getBoundingClientRect(); if (c.tagName === "BUTTON" && !c.classList.contains("vn") && (r.height < (innerWidth < 700 ? 43 : 24) || r.width < 24) && !c.closest("p")) out.push(`small to tap (${r.width | 0}x${r.height | 0}): ${name.slice(0, 30)}`); }
  if (document.querySelectorAll("h1").length !== 1) out.push(`${document.querySelectorAll("h1").length} main headings`); if (document.documentElement.scrollWidth > innerWidth) out.push(`${document.documentElement.scrollWidth - innerWidth}px too wide`);
  const bare = document.body.cloneNode(true); bare.querySelectorAll(".scripture,script,style").forEach((x) => x.remove()); const text = bare.textContent; if (/—/.test(text)) out.push("em dash"); if (/spotify/i.test(document.documentElement.outerHTML)) out.push("the S word"); return out;
};
for (const colorScheme of ["light", "dark"]) for (let part = 0; part < 2; part++) test(`${size} ${colorScheme} ${part + 1}`, async () => {
  const { p, go } = await fresh(size === "phone" ? phone : desktop, { colorScheme, reducedMotion: "reduce" }), all = [];
  for (const u of pages.filter((_, i) => i % 2 === part)) { await go(u); await until(() => p.evaluate(() => !!document.querySelector("h1") && !/Finding|One moment|Turning to|Looking through/.test(document.body.innerText)), `${u} ready`, 9000); same(await p.evaluate(() => document.documentElement.dataset.theme), colorScheme, "theme"); for (const x of await p.evaluate(check)) all.push(`${u}: ${x}`); }
  same(all.join("\n      "), "", `${all.length} problems`);
});
await run("look", 2);
