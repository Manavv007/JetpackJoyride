import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const app = await preview({ preview: { host: "127.0.0.1", port: 5200 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const size = { width: 850, height: 500 };
  const page = await browser.newPage({
    viewport: size,
    recordVideo: { dir: "captures", size },
  });
  page.on("pageerror", console.error);
  await page.goto(
    app.resolvedUrls.local[0] + (process.env.LITE ? "?quality=lite" : ""),
  );
  await page.waitForFunction(() => document.querySelector("#pick").style.left);
  await page.evaluate(() => {
    const t = performance.now(),
      frames = [];
    let last = t;
    function tick(now) {
      if (now > last) frames.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    }
    window.timings = frames;
    requestAnimationFrame(tick);
  });
  await page.waitForTimeout(1500);
  await page.keyboard.press("e");
  await page.waitForSelector("#mode");
  for (let pass = 0; pass < 3; pass++)
    for (let col = -1; col <= 1; col++) {
      await page.mouse.move(425 + 94 * col, 448);
      await page.mouse.down();
      for (let i = 1; i <= 14; i++) {
        await page.mouse.move(
          425 + col * (94 - (27 * i) / 14),
          448 - (360 * i) / 14,
        );
        await page.waitForTimeout(220);
      }
      await page.mouse.up();
      await page.waitForTimeout(1100);
    }
  assert.equal(await page.textContent("#percent"), "100%");
  const ms = await page.evaluate(() => window.timings.sort((a, b) => a - b));
  console.log({
    frames: ms.length,
    medianMs: ms[Math.floor(ms.length * 0.5)],
    p95Ms: ms[Math.floor(ms.length * 0.95)],
  });
  const video = page.video();
  await page.close();
  console.log(await video.path());
} finally {
  await browser.close();
  app.httpServer.close();
}
