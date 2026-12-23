import {
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
const out = resolve("release");
mkdirSync(out, { recursive: true });
const html = readFileSync("dist/index.html", "utf8");
assert(!html.includes("loom-portal"));
const files = readdirSync("dist", { recursive: true })
  .filter((p) => statSync("dist/" + p).isFile())
  .sort();
for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g))
  assert(url.startsWith("./") && files.includes(url.slice(2)), url);
assert(files.every((p) => /^[\w./-]+$/.test(p) && !p.endsWith(".map")));
const portal = html.replace(
  "<head>",
  '<head><meta name="loom-portal" content="basic">',
);
const bytes = files.reduce(
  (sum, p) => sum + statSync("dist/" + p).size,
  Buffer.byteLength(portal) - Buffer.byteLength(html),
);
assert(files.length <= 1500 && bytes < 15000000);
for (const [name, source] of [
  ["CrazyGames", portal],
  ["Web", html],
]) {
  const path = out + "/Loom-6.0.1-" + name + ".zip";
  rmSync(path, { force: true });
  try {
    writeFileSync("dist/index.html", source);
    execFileSync("zip", ["-q", "-X", path, ...files], { cwd: "dist" });
    execFileSync("unzip", ["-t", path]);
    console.log(
      name,
      files.length,
      bytes,
      statSync(path).size,
      createHash("sha256").update(readFileSync(path)).digest("hex"),
    );
  } finally {
    writeFileSync("dist/index.html", html);
  }
}
