import { desktop, fresh, kept, marked, ok, phone, run, same, select, test, until } from "./kit.mjs";
for (const [name, opts, touch] of [["phone", phone, true], ["desktop", desktop, false]]) {
  test(`${name}: several verses, note, reload, text size, dark, My Margins and back`, async () => {
    const { p, go } = await fresh(opts); await go("/bible?b=MRK&c=1");
    await select(p, ["1", "Good News"], ["3", "wilderness"], touch);
    await p.getByRole("button", { name: "Note", exact: true }).click();
    const box = p.getByRole("dialog"); await box.getByLabel("Your note").fill("Where it starts"); await box.getByLabel(/^Tags/).fill("beginnings, Mark");
    await until(async () => (await kept(p, "annotations"))[0]?.tags.length === 2, "saving the note");
    const words = await marked(p); ok(words.startsWith("Good News") && words.endsWith("wilderness") && words.includes("Behold,"), `marked: ${words}`); ok(!words.includes("It is often used"), "a footnote was marked");
    await box.getByRole("radio").nth(3).click(); await p.keyboard.press("Escape");
    await p.reload(); await until(async () => (await marked(p)) === words, "highlight after reload");
    await p.getByRole("button", { name: "Larger text" }).click(); await p.emulateMedia({ colorScheme: "dark" }); same(await marked(p), words, "after bigger text and dark");
    await go("/margins"); await p.getByText("Where it starts").waitFor(); await p.getByLabel("Search your marks and notes").fill("zebra"); await p.getByText("0 of 1").waitFor();
    await p.getByLabel("Search your marks and notes").fill("starts"); await p.getByLabel("Tag").selectOption("beginnings"); await p.getByLabel("Where").selectOption("Mark");
    await p.locator("ol a").first().click(); await p.waitForURL(/b=MRK.*a=/); await p.getByRole("dialog").getByLabel("Your note").waitFor(); same(await p.getByRole("dialog").getByLabel("Your note").inputValue(), "Where it starts");
    ok(await p.evaluate(() => { const r = document.querySelector("[data-a]").getBoundingClientRect(); return r.top > -20 && r.top < innerHeight; }), "the highlight is not on the screen");
    await p.getByRole("dialog").getByRole("button", { name: "Delete" }).click(); await until(async () => (await marked(p)) === "", "deleting"); await p.getByRole("button", { name: "Undo" }).click(); await until(async () => (await marked(p)) === words, "undo");
  });
  test(`${name}: one word, in an essay, a plan and a study note`, async () => {
    const { p, go } = await fresh(opts);
    for (const [url, k, word] of [["/essay?id=suffering", "b0", null], ["/plan?id=enough&day=2", "p0", null], ["/study?p=starting-again&d=3", "says", null]]) {
      await go(url); await p.locator(`[data-k$="|${k}"]`).first().waitFor(); const w = word ?? await p.evaluate((k) => document.querySelector(`[data-k$="|${k}"]`).textContent.split(" ").find((x) => /^[a-z]{5,}$/.test(x)), k);
      await select(p, [k, w], [k, w], touch); await p.getByRole("button", { name: /^Highlight as/ }).nth(1).click(); await until(async () => (await marked(p)) === w, `marking ${w} on ${url}`); await p.reload(); await until(async () => (await marked(p)) === w, `${w} after reload`);
    }
    same((await kept(p, "annotations")).length, 3);
  });
}
test("overlapping highlights keep every word once", async () => {
  const { p, go } = await fresh(); await go("/bible?b=JHN&c=1"); await p.locator('[data-k$="|1"]').first().waitFor(); const all = () => p.evaluate(() => [...document.querySelectorAll('[data-k$="|1"]')].map((e) => e.textContent).join("")); const before = await all();
  await select(p, ["1", "beginning"], ["1", "Word"]); await p.getByRole("button", { name: /^Highlight as/ }).nth(0).click(); await select(p, ["1", "Word"], ["2", "God"]); await p.getByRole("button", { name: /^Highlight as/ }).nth(2).click();
  await until(async () => (await kept(p, "annotations")).length === 2, "two marks"); same(await all(), before);
});
test("save to journal, and copy", async () => {
  const { c, p, go } = await fresh(); await c.grantPermissions(["clipboard-read", "clipboard-write"]); await go("/bible?b=PSA&c=23"); await select(p, ["1", "shepherd"], ["1", "shepherd"]);
  await p.getByRole("button", { name: "Copy" }).click(); await until(async () => (await p.evaluate(() => navigator.clipboard.readText())).includes("shepherd"), "copying");
  await select(p, ["1", "shepherd"], ["1", "shepherd"]); await p.getByRole("button", { name: "Save to journal" }).click(); await until(async () => (await kept(p, "journal")).length === 1, "journal entry"); ok((await kept(p, "journal"))[0].quote.includes("shepherd"), "quote missing");
});
test("keyboard: mark a verse without a mouse", async () => {
  const { p, go } = await fresh(); await go("/bible?b=MRK&c=1"); const v = p.getByRole("button", { name: /^Verse 4\./ }); await v.focus(); await p.keyboard.press("Enter"); await p.getByRole("toolbar").waitFor();
  await until(() => p.evaluate(() => /^Highlight as/.test(document.activeElement?.getAttribute("aria-label") ?? "")), "focus in the toolbar"); await p.keyboard.press("Enter"); await until(async () => (await marked(p)).startsWith("John came baptizing"), "marking by keyboard");
});
test("colours can be renamed", async () => { const { p, go } = await fresh(); await go("/margins"); await p.getByRole("button", { name: "Name the colours" }).click(); await p.getByRole("textbox", { name: /^Name for/ }).first().fill("Promises"); await until(async () => JSON.stringify(await kept(p, "settings")).includes("Promises"), "name"); await p.reload(); await p.getByRole("button", { name: "Name the colours" }).click(); same(await p.getByRole("textbox", { name: /^Name for/ }).first().inputValue(), "Promises"); });
await run("highlights");
