import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 850, height: 500 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    process.env.GAME_URL || "http://localhost:5173/?quality=lite&practice",
  );
  await p.tap("#pause");
  await p.tap("#preferences");
  await p.tap("#quiet");
  await p.tap("#motion");
  // Restore at final inspection to test payment, reloading and two-sided delivery independently of the full input smoke test.
  async function finish() {
    const state = await p.evaluate(() => localStorage.getItem("loom.runner.3"));
    await p.evaluate((raw) => {
      sessionStorage.setItem("finish", raw);
    }, state);
    await p.reload();
    console.log(
      await p.textContent("#step"),
      await p.textContent("#percent"),
      errors,
    );
    await p.waitForSelector("dialog");
    console.log(await p.textContent("#again"));
    await p.tap("#again");
    await p.waitForSelector("dialog", { state: "hidden" });
  }
  await p.addInitScript(() => {
    const raw = sessionStorage.getItem("finish");
    if (!raw) return;
    sessionStorage.removeItem("finish");
    const s = JSON.parse(raw),
      empty = btoa("\0".repeat(128 * 192 * 4));
    s.wash = JSON.stringify([
      2,
      6,
      JSON.parse(s.wash)[2],
      empty,
      empty,
      empty,
      empty,
      btoa("\x01".repeat(128 * 192)),
    ]);
    localStorage.setItem("loom.runner.3", JSON.stringify(s));
  });
  await finish();
  await finish();
  await finish();
  await p.tap("#pause");
  await p.tap("#equipment");
  await p.locator("#shop button").first().tap();
  await p.waitForFunction(
    () => document.querySelector("#wallet").textContent === "45 credits",
  );
  await p.reload();
  await p.tap("#pause");
  assert.equal(await p.textContent("#wallet"), "45 credits");
  assert.equal(await p.textContent("#quiet"), "Sound off");
  assert.match(await p.textContent("#motion"), /Reduced/);
  await p.tap("#equipment");
  assert.match(await p.textContent("#shop button"), /Equipped/);
  await p.tap("#carpets");
  await p.locator("#jobs button").last().tap();
  await finish();
  await p.tap("#pause");
  assert.equal(await p.textContent("#wallet"), "45 credits");
  await finish();
  await p.tap("#pause");
  assert.equal(await p.textContent("#wallet"), "345 credits");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
