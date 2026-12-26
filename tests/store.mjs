import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1060, height: 650 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(process.env.GAME_URL || "http://localhost:5173/?quality=lite");
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("loom.runner.3")).shop);
  await p.addInitScript(() => {
    if (sessionStorage.force) {
      localStorage.setItem("loom.runner.3", sessionStorage.force);
      sessionStorage.removeItem("force");
    }
  });
  for (let i = 0; i < 2; i++) {
    await p.click("#pick");
    await p.click("#talk .best");
    await p.click("#talk button");
    await p.click("#pick");
    await p.waitForFunction(() =>
      document.querySelector("#pick").textContent.includes("Take"),
    );
    // The wash simulation has separate coverage. Jump to final inspection.
    await p.evaluate(() => {
      let s = JSON.parse(localStorage.getItem("loom.runner.3")),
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
      sessionStorage.setItem("force", JSON.stringify(s));
    });
    await p.reload();
    await p.click("#again");
    await p.click("#pick");
    await p.waitForFunction(() =>
      document.querySelector("#pick").textContent.includes("Store"),
    );
    await p.click("#pick");
    await p.reload();
    await p.waitForSelector("#talk button");
    assert.equal((await read()).book.shelf.length, i + 1);
    if (i === 0) await p.getByText("Serve next customer").click();
  }
  assert.equal((await read()).credits, 0);
  for (const name of ["Dev", "Mira"]) {
    await p.getByText("Call " + name).click();
    await p.click("#pick");
    await p.waitForSelector("#talk button");
  }
  assert.equal((await read()).credits, 225);
  assert.equal((await read()).book.shelf.length, 0);
  await p.getByText("Welcome next customer").click();
  assert.equal((await read()).id, 2);
  assert.deepEqual(errors, []);
  console.log("Two orders stored, reloaded and paid in reverse order.");
} finally {
  await browser.close();
}
