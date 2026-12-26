import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 850, height: 500 } });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    process.env.GAME_URL || "http://localhost:5173/?quality=lite&practice",
  );
  const locked = (value) =>
    p.waitForFunction((v) => Boolean(document.pointerLockElement) === v, value);
  const x = () =>
    p.evaluate(async () => {
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
      return parseFloat(document.querySelector("#tool-marker").style.left);
    });
  const move = (dx) =>
    p.evaluate(
      (dx) =>
        document.dispatchEvent(
          new MouseEvent("mousemove", {
            clientX: 425,
            clientY: 250,
            movementX: dx,
          }),
        ),
      dx,
    );
  await p.waitForSelector("#pick");
  await p.mouse.click(425, 250);
  await locked(true);
  const start = await x();
  await move(80);
  const turned = await x();
  assert.ok(Math.abs(start - turned) > 10);
  await move(-80);
  assert.ok(Math.abs((await x()) - start) < 1);
  for (let i = 0; i < 16; i++) await move(100);
  const beyond = await x();
  console.log({ start, turned, beyond });
  assert.ok(Math.abs(beyond - start) > 5);
  await move(-1600);
  assert.ok(Math.abs((await x()) - start) < 1);
  await p.keyboard.press("e");
  await locked(false);
  await p.waitForSelector("#mode");
  await p.keyboard.press("f");
  await locked(true);
  await p.keyboard.press("p");
  await locked(false);
  await p.waitForSelector("dialog");
  await p.click("#preferences");
  await p.locator("#sensitivity").fill("150");
  await p.click("#again");
  await p.keyboard.press("w");
  await locked(true);
  await p.keyboard.press("f");
  await locked(false);
  await p.reload();
  await p.click("#pause");
  assert.equal(await p.inputValue("#sensitivity"), "150");
  await p.click("#again");
  await p.evaluate(() => {
    document.querySelector("canvas").requestPointerLock = () =>
      Promise.reject(new Error("denied"));
  });
  await p.mouse.click(425, 250);
  await p.mouse.move(435, 250);
  const before = await x();
  await p.keyboard.down("Shift");
  await p.mouse.move(250, 250);
  await p.keyboard.up("Shift");
  assert.equal(await x(), before);
  await p.mouse.move(300, 250);
  assert.ok(Math.abs((await x()) - before) > 10);
  assert.deepEqual(errors, []);
  console.log("camera checks passed");
} finally {
  await browser.close();
}
