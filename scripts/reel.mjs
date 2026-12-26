import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
const frames = process.env.FRAMES || "release/frames";
mkdirSync(frames, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on("pageerror", console.log);
  await p.addInitScript(() => {
    let t = 0;
    performance.now = () => t;
    let q = [];
    window.requestAnimationFrame = (fn) => q.push(fn);
    window.step = () => {
      t += 1000 / 15;
      const a = q;
      q = [];
      a.forEach((fn) => fn(t));
    };
  });
  await p.goto(process.env.GAME_URL || "http://localhost:5173/");
  let k = 0;
  async function frame(save = true) {
    const s = await p.evaluate((save) => {
      window.step();
      return save
        ? document
            .querySelector("canvas")
            .toDataURL("image/jpeg", 0.96)
            .split(",")[1]
        : null;
    }, save);
    if (save)
      writeFileSync(
        frames + "/" + String(k++).padStart(4, "0") + ".jpg",
        Buffer.from(s, "base64"),
      );
  }
  for (let stage of [7, 8, 0, 1, 2, 3, 4, 5, 6]) {
    await frame(false);
    await p.keyboard.press("e");
    await frame(false);
    const shots =
      { 7: 36, 8: 36, 1: 24, 2: 30, 3: 66, 4: 30, 6: 18 }[stage] || 0;
    const passes = stage === 3 ? 3 : 1;
    for (let pass = 0; pass < passes; pass++)
      for (const col of [-1, 1, 0]) {
        const n = shots && col === 0 ? shots / passes : 1;
        await p.mouse.move(640 + 135 * col, 645);
        await p.mouse.down();
        for (let f = 1; f <= n; f++) {
          const t = f / n;
          await p.mouse.move(640 + col * (135 - 39 * t), 645 - 519 * t);
          if (n > 1) await frame();
        }
        await p.mouse.up();
      }
    console.log(stage, k, await p.textContent("#percent"));
    await p.evaluate(() => {
      for (let i = 0; i < 14; i++) window.step();
    });
  }
} finally {
  await b.close();
}
