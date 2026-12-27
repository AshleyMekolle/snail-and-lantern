// Opens every outside address in the app and prints its answer and title. Needs the internet. node scripts/check-links.mjs
import fs from "node:fs";
const text = ["src/views", "src/data"].flatMap((d) => fs.readdirSync(d).map((f) => fs.readFileSync(`${d}/${f}`, "utf8"))).join("\n") + fs.readFileSync("content/quotes.json", "utf8").replace(/"gutenberg":\s*"?(\d+)"?/g, '"https://www.gutenberg.org/ebooks/$1"');
const urls = [...new Set(text.match(/https:\/\/[^"'`\s)<>$]+/g))].filter((u) => !/youtube\.com|music\.apple\.com\/$/.test(u));
await Promise.all(urls.map(async (u) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (link check)" } }); const t = (await r.text()).match(/<title[^>]*>([^<]*)/i)?.[1].trim().replace(/\s+/g, " ").slice(0, 90); console.log(r.status, u, "|", t); } catch (e) { console.log("ERR", u, e.cause?.code ?? e.message); } }));
