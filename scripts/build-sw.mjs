// After `next build`: lists every file in out/ and writes a service worker that keeps them all, so the whole app works offline.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
const root = "out", files = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (!/(^|[\\/])sw\.js$|\.map$/.test(p)) files.push(p); } };
walk(root);
// Next on Windows writes out/bible/__next.bible/__PAGE__.txt, but the browser asks for out/bible/__next.bible.__PAGE__.txt.
const segment = (f) => { const parts = path.relative(root, f).split(path.sep), i = parts.findIndex((x) => x.startsWith("__next.")); return i >= 0 && i < parts.length - 1 ? path.join(root, ...parts.slice(0, i), parts.slice(i).join(".")) : null; };
files.forEach((f, i) => { const to = segment(f); if (to) { fs.renameSync(f, to); files[i] = to; } });
const hash = createHash("sha256"); for (const f of files.sort()) hash.update(f).update(fs.readFileSync(f));
const urls = files.map((f) => "/" + path.relative(root, f).split(path.sep).map(encodeURIComponent).join("/"));
fs.writeFileSync(path.join(root, "sw.js"), `const CACHE = "snail-${hash.digest("hex").slice(0, 16)}";
const FILES = ${JSON.stringify(urls)};
const known = new Set(FILES);
self.addEventListener("install", (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE); const old = (await caches.keys()).filter((k) => k.startsWith("snail-") && k !== CACHE);
  const queue = [...FILES];
  await Promise.all(Array.from({ length: 8 }, async () => { for (let u; (u = queue.shift()); ) {
    if (await c.match(u)) continue;
    // Files whose names contain their own hash cannot have changed, so copy them across from the last version.
    if (u.startsWith("/_next/static/")) { let hit; for (const k of old) hit ??= await (await caches.open(k)).match(u); if (hit) { await c.put(u, hit); continue; } }
    const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(u + " " + r.status); await c.put(u, r);
  } }));
  await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("snail-") && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const p = u.pathname.replace(/\\/$/, "") || "/index";
  const key = known.has(u.pathname) ? u.pathname : known.has(p + ".html") ? p + ".html" : null;
  if (!key) { if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(async () => (await caches.match("/404.html")) ?? Response.error())); return; }
  e.respondWith((async () => (await (await caches.open(CACHE)).match(key)) ?? fetch(e.request))());
});
`);
console.log(`Service worker keeps ${urls.length} files, ${(files.reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6).toFixed(1)} MB`);
