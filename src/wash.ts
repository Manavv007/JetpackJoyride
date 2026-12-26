import { inside, radiusFor } from "./orders";
import { runner, remaining, finishCheck } from "./sim/contracts";
export const stages = [
  ["Prewash", "pressure washer", "Wet the whole rug with the fan jet"],
  ["Detergent", "foam sprayer", "Coat the wet fibres with foam"],
  [
    "Deep scrub",
    "rotary scrubber",
    "Work the foam into the pile until it turns brown",
  ],
  ["Drain", "squeegee", "Rub back and forth · Push mud into the drain"],
  ["Rinse", "pressure washer", "Rinse away the remaining suds"],
  ["Extract", "extractor", "Vacuum up the standing water"],
  ["Dry", "air dryer", "Dry the damp patches to restore the pile"],
  [
    "Acid bloom",
    "Fizz Acid jug",
    "Pour across the heavy soil · Watch the bubbles rise",
  ],
  ["Clear foam", "pressure washer", "Wash away the foam and loosened grime"],
] as const;
export function fresh(heavy = false, id = 0, variant = 0) {
  const g = runner();
  g.water.fill(0);
  for (let i = 0; i < g.slurry.length; i++) {
    const x = (i % 128) - 63.5,
      y = Math.floor(i / 128) - 95.5;
    if (!inside(id, x, y)) {
      g.active[i] = g.slurry[i] = g.bound[i] = 0;
      continue;
    }
    if (id || variant) {
      const stain =
        0.5 +
        0.5 * Math.sin(0.09 * x + id + variant) * Math.cos(y * 0.084 + variant);
      g.bound[i] *= 0.75 + 0.39 * stain;
      g.slurry[i] += 0.19 * stain;
    }
    if (heavy) g.slurry[i] += 0.32;
  }
  return {
    ...g,
    heavy,
    stage: heavy ? 7 : 0,
    total: remaining(g),
    foam: new Float32Array(g.water.length),
    coverage: new Uint8Array(g.water.length),
  };
}
export type Job = ReturnType<typeof fresh>;
function treat(g: Job, i: number, steam: boolean) {
  if (!g.active[i] || g.coverage[i]) return;
  g.coverage[i] = 1;
  switch (g.stage) {
    case 7:
      g.foam[i] = 1;
      g.water[i] = 0.65;
      break;
    case 8:
      g.foam[i] = 0;
      g.slurry[i] = Math.max(0, g.slurry[i] - 0.32);
      g.water[i] = 0.15;
      break;
    case 0:
      g.water[i] = 1;
      break;
    case 1:
      g.foam[i] = 1;
      break;
    case 2: {
      const dirt = g.bound[i] * (steam ? 0.45 : 0.23);
      g.bound[i] -= dirt;
      g.slurry[i] += dirt;
      g.foam[i] = 0.65;
      break;
    }
    case 4:
      g.foam[i] = 0;
      g.water[i] = 1;
      break;
    case 5:
      g.water[i] = 0.34;
      break;
    case 6:
      g.water[i] = 0;
      break;
  }
}
// Distance to the swept segment keeps broad strokes continuous on slow devices.
export function apply(
  g: Job,
  x0: number,
  y0: number,
  x: number,
  y: number,
  gear: boolean[] = [],
) {
  if (g.stage === 3) return;
  const radius = radiusFor(g.stage, gear);
  const dx = x - x0,
    dy = y - y0,
    len = dx * dx + dy * dy;
  for (
    let j = Math.max(0, Math.floor(Math.min(y0, y) - radius));
    j < Math.min(g.h, Math.max(y0, y) + radius);
    j++
  )
    for (
      let i = Math.max(0, Math.floor(Math.min(x0, x) - radius));
      i < Math.min(g.w, Math.max(x0, x) + radius);
      i++
    ) {
      const a = i + 0.5 - x0,
        b = j + 0.5 - y0,
        t = len ? Math.min(1, Math.max(0, (a * dx + b * dy) / len)) : 0;
      if ((a - t * dx) ** 2 + (b - t * dy) ** 2 <= radius * radius)
        treat(g, j * g.w + i, gear[9]);
    }
}
export function measure(g: Job, lamp = false) {
  if (g.stage === 3) return finishCheck(g, g.total, lamp ? 50 : 95);
  let area = 0,
    count = 0,
    spot = -1;
  for (let i = 0; i < g.coverage.length; i++) {
    if (!g.active[i]) continue;
    area++;
    if (g.coverage[i]) count++;
    else spot = i;
  }
  // Measurement must never treat cells the player has not reached.
  const percent = Math.floor((count * 1000) / area) / 10;
  return { percent, spot: percent >= (lamp ? 50 : 85) ? spot : -1 };
}
export function advance(g: Job) {
  if (measure(g).percent !== 100 || g.stage === 6) return false;
  if (g.stage === 8) g.total = remaining(g);
  g.stage = g.stage === 8 ? 0 : g.stage + 1;
  g.coverage.fill(0);
  return true;
}
const names = ["bound", "slurry", "water", "foam", "coverage"] as const;
export function encode(g: Job) {
  const parts = names.map((n) => {
    const bytes = new Uint8Array(g[n].buffer);
    let text = "";
    for (let i = 0; i < bytes.length; i += 8192)
      text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(text);
  });
  return JSON.stringify([2, g.stage, g.heavy, ...parts]);
}
export function decode(raw: string, id = 0, variant = 0) {
  const [v, s, ...parts] = JSON.parse(raw);
  if (
    (v !== 1 && v !== 2) ||
    !Number.isInteger(s) ||
    s < 0 ||
    s >= stages.length
  )
    throw Error("Invalid wash");
  const heavy = v === 2 ? parts.shift() : false;
  if (typeof heavy !== "boolean" || (!heavy && s > 6))
    throw Error("Invalid mode");
  const g = fresh(heavy, id, variant);
  if (heavy && s < 7) g.total = fresh(false, id, variant).total;
  g.stage = s;
  names.forEach((n, i) => {
    const bytes = atob(parts[i]);
    if (bytes.length !== g[n].byteLength) throw Error("Invalid length");
    new Uint8Array(g[n].buffer).set(
      Uint8Array.from(bytes, (c) => c.charCodeAt(0)),
    );
    if (
      g[n].some(
        (x) =>
          !Number.isFinite(x) ||
          x < 0 ||
          x > (n === "coverage" || n === "foam" ? 1 : 25000),
      )
    )
      throw Error("Invalid surface");
  });
  // Older saves added a uniform layer of foam at the rinse handoff.
  if (s === 4)
    for (let i = 0; i < g.foam.length; i++) {
      if (
        !g.coverage[i] &&
        g.foam[i] === Math.fround(0.22) &&
        g.water[i] === Math.fround(0.16)
      ) {
        g.foam[i] = 0.09;
        g.water[i] = 0;
      }
    }
  return g;
}
