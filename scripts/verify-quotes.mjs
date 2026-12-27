// Checks each quotation in content/quotes.json, word for word, against the Project Gutenberg text it cites.
// Usage: node scripts/verify-quotes.mjs [folder with already downloaded <id>.txt files]
import fs from "node:fs";
const dir = process.argv[2]; const quotes = JSON.parse(fs.readFileSync("content/quotes.json", "utf8"));
const norm = (s) => s.replace(/[_*]/g, "").replace(/\[\d+\]|\{\d+\}/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").toLowerCase();
const ids = [...new Set(Object.values(quotes).map((q) => q.gutenberg))];
const texts = new Map(await Promise.all(ids.map(async (id) => [id, norm(dir ? fs.readFileSync(`${dir}/${id}.txt`, "utf8") : await (await fetch(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`)).text())])));
let bad = 0;
for (const [k, q] of Object.entries(quotes)) { const t = texts.get(q.gutenberg); const i = t.indexOf(norm(q.text)); if (i < 0) { bad++; console.log(`NOT FOUND ${k}`); } else if (process.argv.includes("--show")) console.log(`${k}: …${t.slice(Math.max(0, i - 260), i)}`); }
console.log(`${Object.keys(quotes).length - bad} of ${Object.keys(quotes).length} quotations match their source`); process.exit(bad ? 1 : 0);
