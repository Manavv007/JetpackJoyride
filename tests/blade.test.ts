import { test, expect } from "vitest";
import { fixture, result, scratch } from "../src/sim/contracts";
import { stepBlade } from "../src/sim/blade";
const stroke = {
  x0: 5,
  x: 5,
  y0: 0,
  y: 6,
  nx: 0,
  ny: 1,
  halfWidth: 2,
  contact: true,
  dt: 1 / 30,
};
const sum = (a: Float32Array) => a.reduce((v, b) => v + b, 0);
test.each([
  {},
  { y: 12 },
  { nx: 0.6, ny: 0.8, x: 9 },
  { x0: 10, x: 10 },
  { x0: 0, x: 0 },
])("mass and finite cells %o", (params) => {
  const g = fixture(10, 10),
    r = result(),
    m = sum(g.slurry);
  stepBlade(g, { ...stroke, ...params }, scratch(g), r);
  expect(sum(g.slurry) + r.slurry).toBeCloseTo(m, 4);
  expect(sum(g.water) + r.water).toBeCloseTo(100);
  expect(Math.min(...g.slurry)).toBeGreaterThanOrEqual(0);
  expect(r.volume).toBeGreaterThan(0);
});
test.each([{ contact: false }, { y: 0 }, { y: -4 }, { y: 0, x: 10 }])(
  "lift or reverse %o",
  (params) => {
    const g = fixture(10, 10);
    stepBlade(g, { ...stroke, ...params }, scratch(g), result());
    expect(g).toEqual(fixture(10, 10));
  },
);
test("ridge, hole and repeat", () => {
  const g = fixture(10, 10),
    r = result();
  g.active[55] = 0;
  g.water[55] = g.slurry[55] = 0;
  stepBlade(g, stroke, scratch(g), r);
  expect(g.water[64]).toBe(7);
  expect(g.water[54]).toBe(0);
  expect(g.water[55]).toBe(0);
  expect(r.water).toBe(5);
  stepBlade(g, stroke, scratch(g), r);
  expect(r.water).toBe(0);
});
test("segmentation", () => {
  const a = fixture(10, 10),
    b = fixture(10, 10);
  stepBlade(a, stroke, scratch(a), result());
  for (let j = 0; j < 60; j++)
    stepBlade(
      b,
      { ...stroke, y0: j / 10, y: (j + 1) / 10 },
      scratch(b),
      result(),
    );
  expect(a).toEqual(b);
});
