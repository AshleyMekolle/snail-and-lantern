// npm test: serves the built app and runs every browser test, two groups at a time. Needs `npm run build` first, Microsoft Edge, and the internet for the player tests.
import { spawn } from "node:child_process";
const port = "3222", env = { ...process.env, PORT: port, BASE: `http://localhost:${port}` }, server = spawn(process.execPath, ["scripts/serve.mjs"], { env, stdio: "inherit" });
await new Promise((r) => setTimeout(r, 800)); if (server.exitCode !== null) process.exit(1);
const queue = [["references.mjs"], ["keeping.mjs"], ["listening.mjs"], ["offline.mjs"], ["highlights.mjs"], ["look.mjs", "phone"], ["look.mjs", "desktop"]]; let bad = 0;
await Promise.all([0, 1].map(async () => { for (let a; (a = queue.shift()); ) await new Promise((done) => spawn(process.execPath, [`tests/${a[0]}`, ...a.slice(1)], { env, stdio: "inherit" }).on("exit", (c) => { if (c) bad++; done(); })); }));
server.kill(); console.log(bad ? `${bad} groups had failures` : "Everything passed"); process.exit(bad ? 1 : 0);
