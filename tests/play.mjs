import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5199 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const hasTouch of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 850, height: 500 },
      hasTouch,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto(process.env.GAME_URL || server.resolvedUrls.local[0]);
    await page.waitForFunction(
      () => document.querySelector("#pick").style.left,
    );
    if (!hasTouch) {
      const marker = page.locator("#tool-marker");
      await page.mouse.move(400, 215);
      const before = await marker.evaluate((m) => m.style.left);
      await page.mouse.move(490, 215);
      await page.waitForFunction(
        (x) => document.querySelector("#tool-marker").style.left !== x,
        before,
      );
      await page.mouse.move(400, 215);
    }
    if (!hasTouch) await page.screenshot({ path: "studio.png" });
    if (hasTouch) await page.tap("#pick");
    else await page.keyboard.press("e");
    await page.waitForSelector("#mode");
    assert(await page.isHidden("#pick"));
    if (!hasTouch) {
      await page.keyboard.press("f");
      await page.mouse.move(425, 448);
      await page.mouse.down();
      await page.keyboard.down("w");
      await page.mouse.move(425, 88, { steps: 3 });
      await page.keyboard.up("w");
      await page.keyboard.press("f");
      await page.mouse.move(425, 448);
      await page.mouse.move(425, 88);
      await page.mouse.up();
      assert.equal(await page.textContent("#percent"), "0%");
    } else {
      await page.tap("#mode");
      assert(await page.isVisible("#stick"));
      await page.tap("#mode");
      assert(await page.isHidden("#stick"));
    }
    await page.click("#pause");
    await page.click("#again");
    const client = await page.context().newCDPSession(page);
    for (let pass = 0; pass < 3; pass++)
      for (const col of [-1, 0, 1]) {
        const start = 425 + col * 94,
          end = 425 + col * 67;
        if (hasTouch)
          await client.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [{ x: start, y: 448 }],
          });
        else {
          await page.mouse.move(start, 448);
          await page.mouse.down();
        }
        for (let i = 1; i <= 2; i++) {
          const x = start + ((end - start) * i) / 2,
            y = 448 - i * 180;
          if (hasTouch)
            await client.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ x, y }],
            });
          else await page.mouse.move(x, y);
          if (pass === 0 && col === -1 && i === 1) {
            if (hasTouch)
              await client.send("Input.dispatchTouchEvent", {
                type: "touchEnd",
                touchPoints: [],
              });
            else await page.mouse.up();
            assert.equal(await page.textContent("#percent"), "0%");
            if (!hasTouch) {
              await page.mouse.move(600, 350);
              await page.screenshot({ path: "pile.png" });
              await page.mouse.move(x, y);
              await page.mouse.down();
            } else
              await client.send("Input.dispatchTouchEvent", {
                type: "touchStart",
                touchPoints: [{ x, y }],
              });
          }
          if (!hasTouch && col === 0 && i === 1)
            await page.screenshot({ path: "stroke.png" });
        }
        if (hasTouch)
          await client.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
        else await page.mouse.up();
        console.log(
          hasTouch ? "touch" : "mouse",
          await page.textContent("#percent"),
        );
        if (col === 0) await page.screenshot({ path: "mid.png" });
      }
    assert.equal(await page.textContent("#percent"), "100%");
    await page.click("#again");
    assert.equal(await page.textContent("#percent"), "0%");
    await page.waitForSelector("#pick");
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
