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
import { runner, remaining, drainedPercent } from "../src/sim/contracts";
test("a partial pass leaves a ridge until resumed and drained", () => {
  const g = runner(10, 10),
    start = remaining(g),
    r = result(),
    tmp = scratch(g);
  stepBlade(g, stroke, tmp, r);
  expect(drainedPercent(g, start)).toBe(0);
  const ridge = g.slurry[64];
  expect(ridge).toBeGreaterThan(2);
  stepBlade(g, { ...stroke, contact: false, y0: 6, y: 10 }, tmp, r);
  expect(g.slurry[64]).toBe(ridge);
  stepBlade(g, { ...stroke, y0: 6, y: 10 }, tmp, r);
  expect(r.slurry).toBeGreaterThan(ridge);
  expect(remaining(g) + r.slurry).toBeCloseTo(start, 4);
  expect(drainedPercent(g, start)).toBeGreaterThan(0);
});
test("return rub loosens dirt without draining and a single pass never finishes", () => {
  const g = runner(10, 10),
    start = remaining(g),
    r = result(),
    tmp = scratch(g);
  const full = { ...stroke, halfWidth: 6, y: 10 };
  stepBlade(g, full, tmp, r);
  const credit = drainedPercent(g, start),
    bound = g.bound[4];
  expect(credit).toBeGreaterThan(0);
  expect(credit).toBeLessThan(80);
  stepBlade(g, { ...full, y0: 10, y: 0 }, tmp, r);
  expect(g.bound[4]).toBeLessThan(bound);
  expect(drainedPercent(g, start)).toBe(credit);
  for (let i = 0; i < 2; i++) stepBlade(g, full, tmp, r);
  expect(drainedPercent(g, start)).toBe(100);
});
test("side edge retains mud and last specks cannot round to completion", () => {
  const g = runner(10, 10),
    start = remaining(g),
    r = result();
  stepBlade(
    g,
    { ...stroke, x0: 0, x: 11, y0: 5, y: 5, nx: 1, ny: 0 },
    scratch(g),
    r,
  );
  expect(r.slurry).toBe(0);
  expect(drainedPercent(g, start)).toBe(0);
  g.bound.fill(0);
  g.slurry.fill(0);
  g.slurry[0] = 0.0001;
  expect(drainedPercent(g, start)).toBe(99.9);
});
import { finishCheck } from "../src/sim/contracts";
test("the last speck stays marked until it reaches the drain", () => {
  const g = runner(),
    initial = remaining(g);
  g.bound.fill(0);
  g.slurry.fill(0);
  g.slurry[128 * 25] = 12;
  expect(drainedPercent(g, initial)).toBe(99.9);
  expect(finishCheck(g, initial)).toEqual({ percent: 99.9, spot: 128 * 25 });
  expect(remaining(g)).toBe(12);
  stepBlade(
    g,
    { ...stroke, x0: 2, x: 2, y0: 0, y: 193, halfWidth: 22 },
    scratch(g),
    result(),
  );
  expect(finishCheck(g, initial)).toEqual({ percent: 100, spot: -1 });
  expect(remaining(g)).toBe(0);
});
test("visible ridge near completion stays marked until pushed away", () => {
  const g = runner(),
    initial = remaining(g);
  g.bound.fill(0);
  g.slurry.fill(0);
  g.slurry.fill(9, 128 * 84 + 20, 128 * 84 + 34);
  const { percent, spot } = finishCheck(g, initial);
  expect(percent).toBeGreaterThan(99);
  expect(percent).toBeLessThan(100);
  expect(g.slurry[spot]).toBe(9);
  stepBlade(
    g,
    { ...stroke, x: 27, x0: 27, y0: 80, y: 193, halfWidth: 22 },
    scratch(g),
    result(),
  );
  expect(finishCheck(g, initial).percent).toBe(100);
});

test("fractional pointer events cannot repeatedly skip rows on a full pass", () => {
  const g = runner(),
    t = scratch(g),
    r = result();
  for (let pass = 0; pass < 3; pass++) {
    for (const x of [0, 21.5, 64, 106.5, 128]) {
      let y0 = -1.1;
      for (const y of [
        7.5, 20.27, 46.5, 67.049, 88.5, 135.062, 149.5, 191.5, 193.07,
      ]) {
        stepBlade(g, { ...stroke, x0: x, x, y0, y, halfWidth: 22 }, t, r);
        y0 = y;
      }
    }
  }
  expect(remaining(g)).toBe(0);
});
import { contactStart } from "../src/sim/blade";
test.each([0, 127, 128 * 191, 128 * 192 - 1, 128 * 95 + 64])(
  "re-grabbing a thin patch at cell %i clears it without free progress",
  (p) => {
    const g = runner(),
      t = scratch(g),
      r = result();
    g.bound.fill(0);
    g.slurry.fill(0);
    g.bound[p] = 0.3;
    g.slurry[p] = 0.001;
    const x = (p % 128) + 0.5,
      y = Math.floor(p / 128) + 0.5;
    for (let i = 0; i < 2; i++) {
      const y0 = contactStart(g, x, y + 0.75, 22);
      stepBlade(g, { ...stroke, x0: x, x, y0, y: 193, halfWidth: 22 }, t, r);
      if (!i) expect(remaining(g)).toBeGreaterThan(0);
    }
    expect(remaining(g)).toBe(0);
  },
);
