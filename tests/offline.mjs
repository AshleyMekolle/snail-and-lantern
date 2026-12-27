import { base, desktop, fresh, kept, marked, ok, phone, run, same, select, test, until } from "./kit.mjs";
const ready = async (p) => { await p.goto(base + "/"); await until(() => p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r?.active && !!navigator.serviceWorker.controller; }), "the offline copy", 45000); };
test("after one visit, every page, book and essay works with no internet", async () => {
  const { c, p } = await fresh(phone, { serviceWorkers: "allow" }); await ready(p); await c.setOffline(true);
  const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  for (const [u, words] of [["/", "You don’t have to know"], ["/bible?b=OBA&c=1", "Obadiah"], ["/bible?b=REV&c=22", "Amen"], ["/plans", "What are you facing"], ["/plan?id=rejection&day=3", "Somewhere today"], ["/essay?id=hell", "A question to sit with"], ["/study?p=starting-again&d=3", "What is debated"], ["/how-to-read", "Observe"], ["/shelf", "Gilead"], ["/help", "116 123"], ["/voices", "BibleProject"], ["/settings", "Backup"]]) { await p.goto(base + u); await p.getByText(words).first().waitFor(); }
  same(bad.join(), "");
  // moving about by tapping, not only by loading
  await p.goto(base + "/library"); await p.getByRole("link", { name: /The Big Questions/ }).click(); await p.getByRole("link", { name: /Is doubt the opposite/ }).click(); await p.getByText("A question to sit with").waitFor();
  await p.goto(base + "/bible?b=MRK&c=1"); await select(p, ["1", "Good News"], ["2", "Behold"], true); await p.getByRole("button", { name: /^Highlight as/ }).nth(2).click(); await until(async () => (await marked(p)).length > 20, "marking offline"); const m = await marked(p); await p.reload(); await until(async () => (await marked(p)) === m, "the mark after reloading offline");
  await p.goto(base + "/bible"); await p.getByPlaceholder("Words, or Mark 4:38").fill("vanity of vanities"); await p.keyboard.press("Enter"); await p.getByText(/Ecclesiastes 1:2/).first().waitFor({ timeout: 20000 });
  same((await kept(p, "annotations")).length, 1);
});
test("installable: manifest, icons", async () => {
  const { p } = await fresh(desktop, { serviceWorkers: "allow" }); await p.goto(base + "/"); const href = await p.locator('link[rel="manifest"]').getAttribute("href"), r = await p.request.get(base + href); ok(r.ok(), "manifest"); const m = await r.json(); same(m.display, "standalone"); for (const i of m.icons) ok((await p.request.get(base + i.src)).ok(), i.src); ok((await p.request.get(base + (await p.locator('link[rel="apple-touch-icon"]').getAttribute("href")))).ok(), "apple icon");
});
await run("offline", 2);
