export type Grid = {
  w: number;
  h: number;
  active: Uint8Array;
  bound?: Float32Array;
  foam?: Float32Array;
  water: Float32Array;
  slurry: Float32Array;
};
export type Stroke = {
  x0: number;
  y0: number;
  x: number;
  y: number;
  nx: number;
  ny: number;
  halfWidth: number;
  contact: boolean;
  dt: number;
};
export function fixture(w = 128, h = 192): Grid {
  return {
    w,
    h,
    active: new Uint8Array(w * h).fill(1),
    water: new Float32Array(w * h).fill(1),
    slurry: Float32Array.from(
      { length: w * h },
      (_, i) =>
        0.75 +
        0.17 * Math.sin((i % w) * 0.13 + (i / w) * 0.21) +
        0.08 * Math.cos(i * 11),
    ),
  };
}
export const result = () => ({
  water: 0,
  slurry: 0,
  volume: 0,
  minX: Infinity,
  minY: Infinity,
  maxX: -1,
  maxY: -1,
});
export type Result = ReturnType<typeof result>;
export const scratch = (g: Grid) => new Int32Array(g.w * g.h);

// The runner starts with loose surface mud over two layers of embedded soil.
export function runner(w = 128, h = 192) {
  const g = fixture(w, h);
  const bound = g.slurry.map((m) => m * 0.68);
  for (let i = 0; i < bound.length; i++) g.slurry[i] -= bound[i];
  return { ...g, bound };
}
export function remaining(g: Grid) {
  let mass = 0;
  for (let i = 0; i < g.slurry.length; i++)
    mass += g.slurry[i] + (g.bound?.[i] ?? 0);
  return mass;
}
export function drainedPercent(g: Grid, initial: number) {
  const left = remaining(g);
  return left === 0
    ? 100
    : Math.max(
        0,
        Math.min(99.9, Math.floor((1 - left / initial) * 1000 + 1e-5) / 10),
      );
}

// Finish isolated residue, but preserve a visible cluster even near the end.
// A 9x9 neighbourhood measures the patch, rather than a single tall texel.
export function finishCheck(g: Grid, initial: number) {
  const percent = drainedPercent(g, initial);
  if (percent < 95 || percent === 100) return { percent, spot: -1 };
  const { w, h, slurry, bound } = g;
  let spot = -1,
    peak = 0;
  for (let p = 0; p < slurry.length; p++) {
    const mass = slurry[p] + (bound?.[p] ?? 0);
    if (!mass) continue;
    const x = p % w,
      y = Math.floor(p / w);
    let score = Math.min(mass, 1);
    for (let j = Math.max(0, y - 4); j <= Math.min(h - 1, y + 4); j++)
      for (let i = Math.max(0, x - 4); i <= Math.min(w - 1, x + 4); i++) {
        const q = j * w + i;
        score += Math.min(3, slurry[q] + (bound?.[q] ?? 0));
      }
    if (score > peak) {
      spot = p;
      peak = score;
    }
  }
  if (percent >= 99.9 || (percent >= 99 && peak < 15)) {
    slurry.fill(0);
    bound?.fill(0);
    return { percent: 100, spot: -1 };
  }
  return { percent, spot };
}
