export type Grid = {
  w: number;
  h: number;
  active: Uint8Array;
  bound?: Float32Array;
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
