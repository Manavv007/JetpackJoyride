export type Grid = {
  w: number;
  h: number;
  active: Uint8Array;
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
