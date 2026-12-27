// Compiles content/ into public/content and src/data, and refuses anything that breaks the content rules.
import fs from "node:fs";
import { bookById, parseRef, refPattern, type Ref } from "../src/lib/refs.ts";
import { plainText } from "../src/lib/rich.ts";

const errors: string[] = [];
const cache = new Map<string, { first: number; chapters: { t: string; s: (number | string | [string, string])[] }[][] }>();
const load = (id: string) => cache.get(id) ?? cache.set(id, JSON.parse(fs.readFileSync(`public/bible/${id}.json`, "utf8"))).get(id)!;
export function verseText(r: Ref) {
  const b = load(r.book); let out = "";
  for (let c = r.c1; c <= r.c2; c++) {
    let v = 0;
    for (const bl of b.chapters[c - b.first]) for (const s of bl.s) {
      if (typeof s === "number") { v = s; continue; }
      if ((c === r.c1 && v < r.v1) || (c === r.c2 && v > r.v2)) continue;
      if (typeof s === "string") out += s; else if (s[0] === "j") out += s[1];
    }
  }
  return out.replace(/\s+/g, " ").trim();
}
const banned = /—|\bembark|unlock your|unleash|\bdelve|tapestry|game.?changer|spiritual journey|\bseason of life\b|God is telling you|God wants you to know|let that sink in/i;
const words = (s: string) => (plainText(s).match(/[\p{L}\p{N}][\p{L}\p{N}’'-]*/gu) ?? []).length;
let refCount = 0, phraseCount = 0;
function check(where: string, s: string) {
  const bad = s.match(banned); if (bad) errors.push(`${where}: banned "${bad[0]}"`);
  if (/["']/.test(s.replace(/<[^>]+>/g, ""))) errors.push(`${where}: straight quote near "${s.match(/.{0,20}["'].{0,12}/)?.[0]}"`);
  for (const m of s.matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)) {
    phraseCount++;
    const r = parseRef(m[1]); if (!r) { errors.push(`${where}: bad reference ${m[1]}`); continue; }
    const t = verseText(r); if (!t.includes(m[2])) errors.push(`${where}: "${m[2]}" is not in ${m[1]}: ${t.slice(0, 330)}`);
  }
  for (const m of s.replace(/\[\[[^\]]+\]\]/g, "").matchAll(refPattern())) { refCount++; if (!parseRef(m[0])) errors.push(`${where}: bad reference ${m[0]}`); }
}
const curl = (s: string) => s.replace(/(\p{L}|\p{N})'(\p{L})/gu, "$1’$2").replace(/(\p{L})'(?=[\s.,;:?!)])/gu, "$1’").replace(/(^|[\s(\[*])"/g, "$1“").replace(/"/g, "”").replace(/(^|[\s(“])'/g, "$1‘").replace(/'/g, "’");

// ---------- plans
const EXPECT: Record<string, number> = JSON.parse(fs.readFileSync("content/plan-lengths.json", "utf8"));
const order = Object.keys(EXPECT);
fs.mkdirSync("public/content/plans", { recursive: true });
const index = []; const studies: Record<string, unknown>[] = []; const openings = new Map<string, string[]>(); let total = 0;
for (const id of order) {
  const file = `content/plans/${id}.txt`;
  if (!fs.existsSync(file)) { errors.push(`missing plan ${id}`); continue; }
  const [head, ...rest] = curl(fs.readFileSync(file, "utf8").replace(/\r/g, "")).split(/\n===\n/);
  const meta = Object.fromEntries(head.split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  for (const k of ["title", "group", "blurb", "before", "facing"]) if (!meta[k]) errors.push(`${id}: no ${k}`); else check(`${id} ${k}`, meta[k]);
  const days = rest.join("\n===\n").split(/\n(?=# )|^(?=# )/).filter((x) => x.startsWith("# ")).map((chunk, i) => {
    const where = `${id} day ${i + 1}`;
    const nl = chunk.indexOf("\n");
    const [title, passage, short] = chunk.slice(2, nl).split("|").map((x) => x.trim());
    const [body, ...tags] = chunk.slice(nl + 1).split(/\n(?=@)/);
    const f = Object.fromEntries(tags.map((x) => { const m = x.match(/^@(\w+)\s+([\s\S]*)$/)!; return [m[1], m[2].trim().replace(/\s*\n\s*/g, " ")]; }));
    for (const k of ["life", "ask", "pray", "do", "context", "says", "debated"]) if (!f[k]) errors.push(`${where}: no @${k}`); else check(`${where} @${k}`, f[k]);
    for (const r of [passage, short ?? passage]) if (!parseRef(r)) errors.push(`${where}: bad passage ${r}`);
    const text = body.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim());
    text.forEach((p) => check(where, p)); check(where, title);
    const n = words(text.join(" ")); total += n;
    if (n < 250 || n > 400) errors.push(`${where}: reflection is ${n} words`);
    const o = plainText(text[0]).split(" ").slice(0, 2).join(" ").toLowerCase(); openings.set(o, [...(openings.get(o) ?? []), where]);
    if (parseRef(passage)) studies.push({ p: id, d: i + 1, title, ref: passage, context: f.context, says: f.says, debated: f.debated, live: f.do });
    return { title, passage, short: short ?? passage, text, life: f.life, ask: f.ask, pray: f.pray, do: f.do, context: f.context, says: f.says, debated: f.debated };
  });
  if (days.length !== EXPECT[id]) errors.push(`${id}: ${days.length} days, expected ${EXPECT[id]}`);
  fs.writeFileSync(`public/content/plans/${id}.json`, JSON.stringify({ id, days }));
  index.push({ id, title: meta.title, group: meta.group, blurb: meta.blurb, before: meta.before, facing: (meta.facing ?? "").split(",").map((x) => x.trim()), days: days.map((d) => ({ title: d.title, passage: d.passage })) });
}
fs.writeFileSync("public/content/studies.json", JSON.stringify(studies));
fs.writeFileSync("src/data/plans.ts", `// Generated by scripts/build-content.ts\nexport type PlanMeta = { id: string; title: string; group: string; blurb: string; before: string; facing: string[]; days: { title: string; passage: string }[] };\nexport const plans: PlanMeta[] = ${JSON.stringify(index, null, 1)};\n`);

// ---------- essays
const quotes: Record<string, { text: string; who: string; work: string; gutenberg: number }> = JSON.parse(fs.readFileSync("content/quotes.json", "utf8"));
const essays = []; const essayFiles = fs.readdirSync("content/essays").filter((x) => x.endsWith(".txt")).sort(); const used = new Set<string>();
for (const f of essayFiles) {
  const id = f.replace(/^\d+-|\.txt$/g, "");
  const [head, body] = curl(fs.readFileSync(`content/essays/${f}`, "utf8").replace(/\r/g, "")).split(/\n===\n/);
  const meta = Object.fromEntries(head.split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  const blocks = body.trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).map((p) => {
    if (p.startsWith("## ")) return { t: "h", s: p.slice(3) };
    if (p.startsWith("<<")) { const q = p.slice(2, -2); used.add(q); if (!quotes[q]) errors.push(`${id}: no quote ${q}`); return { t: "quote", s: q }; }
    if (p.startsWith("[[") && !p.includes("|")) { if (!parseRef(p.slice(2, -2))) errors.push(`${id}: ${p}`); return { t: "verse", s: p.slice(2, -2) }; }
    check(id, p); return { t: "p", s: p };
  });
  for (const k of ["title", "blurb", "question", "people"]) if (!meta[k]) errors.push(`${id}: no ${k}`); else check(id, meta[k]);
  const n = words(blocks.filter((b) => b.t === "p").map((b) => b.s).join(" ")) + blocks.filter((b) => b.t === "quote").reduce((a, b) => a + words(quotes[b.s]?.text ?? ""), 0);
  if (n < 600 || n > 900) errors.push(`${id}: essay is ${n} words`);
  if (!blocks.some((b) => b.t === "h" && /objection/i.test(b.s))) errors.push(`${id}: no objection section`);
  essays.push({ id, ...meta, blocks });
}
for (const q in quotes) if (!used.has(q)) errors.push(`quote ${q} is never used`);
fs.writeFileSync("public/content/essays.json", JSON.stringify({ essays, quotes }));
fs.writeFileSync("src/data/essays.ts", `// Generated by scripts/build-content.ts\nexport type EssayMeta = { id: string; title: string; blurb: string; question: string; people: string };\nexport const essays: EssayMeta[] = ${JSON.stringify(essays.map(({ id, ...e }) => ({ id, title: (e as never)["title"], blurb: (e as never)["blurb"], question: (e as never)["question"], people: (e as never)["people"] })), null, 1)};\n`);

// ---------- book introductions
if (fs.existsSync("content/books.txt")) {
  const intro: Record<string, string[]> = {};
  for (const line of curl(fs.readFileSync("content/books.txt", "utf8").replace(/\r/g, "")).split("\n").filter(Boolean)) {
    const [id, ...parts] = line.split("|").map((x) => x.trim());
    if (!bookById.has(id) || parts.length !== 3) errors.push(`books.txt: ${line.slice(0, 40)}`);
    parts.forEach((p) => check(`books ${id}`, p)); intro[id] = parts;
  }
  for (const id of bookById.keys()) if (!intro[id]) errors.push(`no introduction for ${id}`);
  fs.writeFileSync("public/content/books.json", JSON.stringify(intro));
} else errors.push("missing content/books.txt");

const repeats = [...openings].filter(([, v]) => v.length > 4).map(([k, v]) => `${k} x${v.length}`);
console.log(`${index.length} plans, ${studies.length} days, ${total} words of reflection; ${essays.length} essays; ${refCount} links checked; ${phraseCount} Bible phrases matched`);
if (repeats.length) console.log("Openings used more than 4 times:", repeats.join(", "));
if (errors.length) { console.error(`\n${errors.length} problems\n` + errors.slice(0, 80).join("\n")); process.exit(1); }
