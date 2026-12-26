import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.goto(process.env.GAME_URL || "http://localhost:5173/?quality=lite");
  await p.click("#travel");
  await p.click("#pick");
  await p.click("#again");
  await p.keyboard.press("t");
  await p.click("#pick");
  if (process.env.LOBBY) {
    await p.waitForTimeout(1900);
    await p.screenshot({ path: process.env.LOBBY });
  }
  await p.click("#talk .best");
  await p.click("#talk button");
  await p.click("#pick");
  await p.waitForFunction(() =>
    document.querySelector("#pick").textContent.includes("Take"),
  );
  await p.addInitScript(() => {
    const k = "loom.runner.3",
      s = JSON.parse(localStorage.getItem(k));
    if (sessionStorage.seeded) return;
    sessionStorage.seeded = "yes";
    s.shop.book.shelf.push({
      id: 1,
      visit: 7,
      price: 130,
      bonus: 2,
      heavy: false,
    });
    localStorage.setItem(k, JSON.stringify(s));
  });
  await p.reload();
  await p.click("#pick");
  await p.mouse.click(550, 350);
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#percent").textContent) > 0,
  );
  const before = await p.textContent("#percent");
  await p.click("#pause");
  await p.waitForSelector("#jump");
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await p.click("#jump");
  await p.waitForSelector("#front");
  await p.click("#pick");
  if (process.env.LOBBY) {
    await p.waitForTimeout(1900);
    await p.screenshot({ path: process.env.LOBBY });
  }
  await p.click("#talk .best");
  await p.click("#pause");
  await p.waitForSelector(".booked");
  await p.click(".slots button");
  await p.waitForFunction(() =>
    document.querySelector("#pick").textContent.includes("Return rug"),
  );
  await p.click("#pick");
  assert.equal(
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("loom.runner.3")).shop.credits,
    ),
    105,
  );

  await p.keyboard.press("t");
  await p.waitForSelector("#mode");
  assert.equal(before, await p.textContent("#percent"));
  assert.match(await p.textContent("#mode"), /Walk/);
  assert.equal(await p.isVisible("#pick"), false);
  await p.reload();
  await p.click("#pause");
  await p.waitForSelector(".booked");
  assert.match(await p.textContent(".booked"), /Midnight Garden/);
  assert.equal(await p.textContent("#percent"), before);
  assert.deepEqual(errors, []);
  console.log("Round trip OK", before);
} finally {
  await b.close();
}
