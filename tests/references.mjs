// Opens the passage of every plan day in the real app and compares it, word for word, with the stored Bible, using a separate reading of the reference.
import fs from "node:fs";
import { fresh, ok, run, same, test } from "./kit.mjs";
const list = JSON.parse(fs.readFileSync("public/content/studies.json", "utf8")), books = fs.readdirSync("public/bible").filter((f) => /^[A-Z0-9]{3}\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(`public/bible/${f}`, "utf8")));
const verses = (ref) => {
  const m = ref.match(/^(.+?) (\d+)(?::(\d+))?(?:-(?:(\d+):)?(\d+))?$/); if (!m) throw new Error(`cannot read ${ref}`); const b = books.find((x) => x.name === m[1] || (m[1] === "Psalm" && x.id === "PSA")); if (!b) throw new Error(`no book ${m[1]}`);
  const c1 = +m[2], whole = !m[3], v1 = whole ? 1 : +m[3], c2 = m[4] ? +m[4] : whole && m[5] ? +m[5] : c1, v2 = whole ? 999 : m[5] ? +m[5] : v1; const out = [];
  for (let c = c1; c <= c2; c++) { let v = c === c1 && v1 > 1 ? 0 : 0.5; for (const l of b.chapters[c - b.first]) for (const s of l.s) { if (typeof s === "number") v = s; else if (v) { const t = typeof s === "string" ? s : s[0] === "j" ? s[1] : ""; if ((c > c1 || v >= v1 || (v === 0.5 && l.t === "d")) && (c < c2 || v <= v2)) out.push(t); } } }
  return out.join("").replace(/\s+/g, "");
};
for (let n = 0; n < 3; n++) test(`passages, part ${n + 1}`, async () => {
  const { p, go } = await fresh(); const bad = [];
  for (const s of list.filter((_, i) => i % 3 === n)) { await go(`/study?p=${s.p}&d=${s.d}`); await p.locator(".scripture [data-k]").first().waitFor(); const text = await p.evaluate(() => [...document.querySelector(".scripture").querySelectorAll("[data-k]")].map((e) => e.textContent).join("").replace(/\s+/g, "")); const want = verses(s.ref.replace(/–/g, "-")); if (text !== want) bad.push(`${s.p} ${s.d} ${s.ref}: ${text.length} letters, wanted ${want.length}`); }
  ok(!bad.length, `${bad.length} wrong\n${bad.slice(0, 5).join("\n")}`);
});
test("all fifteen essays end with a question, and every quote has a source link", async () => { const { p, go } = await fresh(); const { essays } = JSON.parse(fs.readFileSync("public/content/essays.json", "utf8")); same(essays.length, 15); for (const e of essays) { await go(`/essay?id=${e.id}`); await p.getByText("A question to sit with").waitFor(); same(await p.locator("figure blockquote").count(), await p.locator('figure figcaption a[href^="https://www.gutenberg.org/ebooks/"]').count(), e.id); } });
await run("references");
