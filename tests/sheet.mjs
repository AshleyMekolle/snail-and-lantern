// Puts several pictures side by side. node tests/sheet.mjs out.png width a.png b.png ...
import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright";
const [out, w, ...files] = process.argv.slice(2); const b = await chromium.launch({ channel: "msedge" }); const p = await b.newPage({ viewport: { width: Number(w) * files.length + 10 * files.length, height: 400 } });
await p.setContent(`<body style="margin:0;display:flex;gap:10px;background:#888">${files.map((f) => `<img style="width:${w}px;align-self:start" src="data:image/png;base64,${fs.readFileSync(path.resolve(f)).toString("base64")}">`).join("")}`); await p.screenshot({ path: out, fullPage: true }); await b.close();
