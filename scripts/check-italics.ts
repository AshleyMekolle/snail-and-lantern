// Lists italic or quoted phrases of four or more words in the plans that look like Bible quotations but are not in the stored text.
import fs from "node:fs";
import { books } from "../src/data/books.ts";
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").replace(/\s+/g, " ").trim();
let all = "";
for (const b of books) { const j = JSON.parse(fs.readFileSync(`public/bible/${b.id}.json`, "utf8")); for (const c of j.chapters) for (const bl of c) for (const s of bl.s) if (typeof s === "string") all += s; else if (Array.isArray(s) && s[0] === "j") all += s[1]; all += " | "; }
all = " " + norm(all) + " ";
let n = 0, ok = 0; const files = [...fs.readdirSync("content/plans").map((f) => "content/plans/" + f), ...fs.readdirSync("content/essays").map((f) => "content/essays/" + f)];
for (const f of files) {
  let day = 0;
  for (const line of fs.readFileSync(f, "utf8").replace(/'/g, "’").split("\n")) {
    if (line.startsWith("# ")) day++;
    if (line.startsWith("@")) { if (!/^@(pray|ask)/.test(line)) { /* checked too */ } else continue; }
    for (const m of line.matchAll(/(?<![\w*])\*([^*]+)\*/g)) {
      const parts = m[1].split(/\s*[…]\s*/).map(norm).filter((x) => x.split(" ").length >= 4);
      for (const p of parts) { n++; if (all.includes(` ${p} `)) ok++; else console.log(`${f.split("/").pop()} d${day}: ${m[1]}`); }
    }
  }
}
console.log(`${ok} of ${n} italic phrases are word for word in the World English Bible`);
