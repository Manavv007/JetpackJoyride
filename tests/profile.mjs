import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  p.setDefaultTimeout(90000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    process.env.GAME_URL || "http://localhost:5173/?quality=lite&practice",
  );
  for (let j = 0; j < 10; j++) {
    await p.click("#pause");
    await p.click("#carpets");
    await p
      .locator("#jobs button")
      .nth(j % 5)
      .click();
    assert.equal(await p.textContent("#percent"), "0%");
  }
  await p.click("#pick");
  await p.mouse.move(508, 640);
  await p.mouse.down();
  await p.mouse.move(545, 124);
  await p.mouse.up();
  console.log(
    await p.evaluate(async () => {
      const frames = [],
        start = performance.now();
      let last = start;
      while (last - start < 60000) {
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        frames.push(now - last);
        last = now;
      }
      frames.sort((a, b) => a - b);
      return {
        count: frames.length,
        fps: (frames.length * 1000) / (last - start),
        p50: frames[Math.floor(frames.length * 0.5)],
        p95: frames[Math.floor(frames.length * 0.95)],
      };
    }),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
