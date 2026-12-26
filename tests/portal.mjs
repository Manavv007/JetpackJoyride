import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import assert from "node:assert/strict";
const dir = mkdtempSync(join(tmpdir(), "loom-"));
execFileSync("unzip", ["-q", "release/Loom-7.0-CrazyGames.zip", "-d", dir]);
const server = createServer((req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/html");
    return res.end(
      '<iframe sandbox="allow-same-origin allow-scripts allow-pointer-lock" style="position:fixed;inset:0;width:100%;height:100%;border:none" src="/test/index.html?quality=lite"></iframe>',
    );
  }
  const path = req.url.split("?")[0];
  if (!path.startsWith("/test/") || path.includes("..")) {
    res.writeHead(404);
    return res.end();
  }
  try {
    const data = readFileSync(join(dir, path.slice(6)));
    res.setHeader(
      "Content-Type",
      {
        ".js": "application/javascript",
        ".css": "text/css",
        ".html": "text/html",
      }[extname(path)],
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const blocked of [false, true]) {
    const p = await browser.newPage({
      hasTouch: blocked,
      viewport: blocked
        ? { width: 390, height: 844 }
        : { width: 1280, height: 720 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    let requests = 0;
    await p.route("https://sdk.crazygames.com/**", (route) => {
      requests++;
      if (blocked) return route.abort();
      return route.fulfill({
        contentType: "application/javascript",
        body: `
 window.events=[];
 window.CrazyGames={SDK:{async init(){},data:{getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v)},game:{
 settings:{muteAudio:true},addSettingsChangeListener(fn){window.update=fn},
 gameplayStart(){events.push("start")},gameplayStop(){events.push("stop")}
 }}};
 `,
      });
    });
    const start = Date.now();
    await p.goto("http://127.0.0.1:" + server.address().port);
    const f = p.frames()[1];
    await f.waitForFunction(() => document.querySelector("#pick")?.style.left);
    console.log(
      blocked ? "Mobile offline" : "Desktop mock",
      "first playable ms",
      Date.now() - start,
    );
    assert.equal(requests, 1);
    if (!blocked) {
      await f.waitForFunction(() => window.events?.length);
      assert.ok(await f.isDisabled("#audio"));
      await f.evaluate(() => window.update({ muteAudio: false }));
      assert.equal(await f.textContent("#audio"), "Sound on");
    }
    await f.click("#pick");
    await f.click("#talk .best");
    await f.click("#talk button");
    await f.click("#pick");
    await f.waitForFunction(() =>
      document.querySelector("#pick")?.textContent.includes("Take"),
    );
    if (blocked) await f.tap("#pick");
    else await f.click("#pick");
    await f.waitForSelector("#mode");
    if (blocked) await p.touchscreen.tap(190, 440);
    else await p.mouse.click(640, 400);
    await f.waitForFunction(
      () => parseFloat(document.querySelector("#percent").textContent) > 0,
    );
    await f.evaluate(() => window.dispatchEvent(new Event("blur")));
    await f.waitForSelector("dialog");
    await p.setViewportSize({ width: 844, height: 390 });
    await f.click("#again");
    if (!blocked) {
      await f.waitForFunction(() => window.events.length === 3);
      assert.deepEqual(await f.evaluate(() => window.events), [
        "start",
        "stop",
        "start",
      ]);
    }
    assert.equal(
      await f.evaluate(() => localStorage.getItem("loom.runner.3")),
      null,
    );
    if (!blocked) {
      const before = await f.textContent("#percent");
      await p.reload();
      const fresh = p.frames()[1];
      await fresh.waitForFunction(
        () => document.querySelector("#pick")?.style.left,
      );
      assert.equal(await fresh.textContent("#percent"), before);
      assert.ok(
        await fresh.evaluate(
          () => sessionStorage.getItem("loom.runner.3").length < 1048576,
        ),
      );
    } else assert.ok(await f.isVisible("#storage"));
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
  server.close();
  rmSync(dir, { recursive: true, force: true });
}
