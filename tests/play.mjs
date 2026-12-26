import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5199 } });
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const touch of process.env.REPEAT
    ? [true]
    : process.env.RECORD
      ? [false]
      : [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 850, height: 500 },
      hasTouch: touch,
      recordVideo: process.env.RECORD
        ? { dir: "captures", size: { width: 850, height: 500 } }
        : undefined,
    });
    page.setDefaultTimeout(60000);
    const errors = [];
    await page.addInitScript(() => {
      window.finished = [];
      new MutationObserver(() => {
        if (document.querySelector("#percent")?.textContent === "100%") {
          const label = document.querySelector("#step").textContent;
          if (!window.finished.includes(label)) window.finished.push(label);
        }
      }).observe(document, { subtree: true, childList: true });
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => {
      errors.push(e);
      console.log(e);
    });
    const client = await page.context().newCDPSession(page);
    async function stroke(x, y, end, z) {
      if (touch) {
        for (const [type, points] of [
          ["touchStart", [{ x, y }]],
          ["touchMove", [{ x: end, y: z }]],
          ["touchEnd", []],
        ])
          await client.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: points,
          });
      } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(end, z, { steps: process.env.RECORD ? 12 : 1 });
        await page.mouse.up();
      }
    }
    const press = async (selector) =>
      touch ? page.tap(selector) : page.click(selector);
    await page.goto(
      process.env.GAME_URL ||
        server.resolvedUrls.local[0] + "?quality=lite&practice",
    );
    await page.waitForFunction(
      () => document.querySelector("#pick").style.left,
    );
    if (process.env.REPEAT) {
      await press("#pause");
      await press("#preferences");
      await press("#quiet");
      await page.evaluate(() => {
        const key = "loom.runner.3";
        const data = JSON.parse(localStorage.getItem(key));
        data.shop.delivered[4] = 1;
        localStorage.setItem("seedOrder", JSON.stringify(data));
      });
      await page.addInitScript(() => {
        if (localStorage.seedOrder) {
          localStorage.setItem("loom.runner.3", localStorage.seedOrder);
          localStorage.removeItem("seedOrder");
        }
      });
      await page.reload();
      await press("#pause");
      await press("#preferences");
      await press("#motion");
      await press("#carpets");
      await page.locator("#jobs button").nth(4).tap();
    }
    if (!touch) {
      await page.screenshot({ path: "studio.png" });
      await page.mouse.move(350, 212);
      const before = await page
        .locator("#tool-marker")
        .evaluate((m) => m.style.left);
      await page.mouse.move(439, 212);
      await page.waitForFunction(
        (x) => document.querySelector("#tool-marker").style.left !== x,
        before,
      );
      await page.mouse.move(350, 212);
    }
    for (const stage of [7, 8, 0, 1, 2, 3, 4, 5, 6]) {
      await page.waitForSelector("#pick");
      assert.equal(
        await page.textContent("#step"),
        ((stage + 2) % 9) + 1 + " / 9",
      );
      console.log(
        touch ? "touch" : "mouse",
        stage,
        await page.textContent("#pick"),
      );
      await press("#pick");
      await page.waitForSelector("#mode");
      if (stage === 0) {
        await press("#mode");
        assert.equal(await page.isVisible("#stick"), touch);
        if (touch) await press("#mode");
        else await page.keyboard.press("f");
        assert.equal(await page.textContent("#percent"), "0%");
        await press("#pause");
        await press("#again");
      }
      for (let pass = 0; pass < (stage === 3 ? 3 : 1); pass++) {
        for (const col of [-1, 0, 1]) {
          if (
            (await page.isHidden("#mode")) ||
            (await page.isVisible("dialog"))
          )
            break;
          const start = 425 + 94 * col,
            end = 425 + 67 * col;
          if (stage === 3 && pass === 0 && col === -1) {
            await stroke(start, 448, 344, 268);
            assert.equal(await page.textContent("#percent"), "0%");
            await stroke(344, 268, end, 88);
          } else await stroke(start, 448, end, 88);
          if (col === -1 && pass === 0) {
            const pct = await page.textContent("#percent");
            assert(parseFloat(pct) > 0, pct);
            if (!touch)
              await page.screenshot({ path: "stage" + stage + ".png" });
            if (stage === 1) {
              await page.reload();
              await page.waitForFunction(
                () => document.querySelector("#pick").style.left,
              );
              assert.equal(await page.textContent("#percent"), pct);
              await press("#pick");
            }
          }
        }
      }
      assert(
        await page.evaluate(
          (s) => window.finished.includes(s),
          ((stage + 2) % 9) + 1 + " / 9",
        ),
        "missing 100% for stage " + stage,
      );
    }
    await page.waitForSelector("dialog[open]");
    assert.equal(await page.textContent("#percent"), "100%");
    await press("#again");
    assert.equal(
      await page.textContent("#step"),
      process.env.REPEAT ? "1 / 9" : "1 / 7",
    );
    assert.equal(await page.textContent("#percent"), "0%");
    assert.deepEqual(errors, []);
    await page.close();
    if (process.env.RECORD) console.log(await page.video().path());
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
