// Serves out/ on this computer. No dependencies. Set PORT to use another port.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
const root = path.resolve("out"), port = Number(process.env.PORT ?? 3000);
if (!fs.existsSync(path.join(root, "index.html"))) { console.error("There is nothing to serve yet. Run: npm run build"); process.exit(1); }
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon" };
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
  const base = path.join(root, p), ok = (f) => f.startsWith(root + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile();
  const file = [base, `${base.replace(/[\\/]$/, "")}.html`, path.join(base, "index.html")].find(ok), real = file ?? path.join(root, "404.html");
  res.writeHead(file ? 200 : 404, { "content-type": types[path.extname(real)] ?? "application/octet-stream", "cache-control": p.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin" });
  fs.createReadStream(real).pipe(res);
}).on("error", (e) => { console.error(e.code === "EADDRINUSE" ? `Port ${port} is busy. In PowerShell, try: $env:PORT=4000; npm start` : e.message); process.exit(1); }).listen(port, () => console.log(`Snail & Lantern is at http://localhost:${port}`));
