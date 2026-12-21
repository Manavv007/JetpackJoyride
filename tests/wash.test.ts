import { test, expect } from "vitest";
import {
  fresh,
  apply,
  measure,
  advance,
  encode,
  decode,
  type Job,
} from "../src/wash";
import { remaining, scratch, result } from "../src/sim/contracts";
import { stepBlade } from "../src/sim/blade";

function cover(g: Job) {
  for (let x = 10; x < 145; x += 36) apply(g, x, 0, x, 192);
  expect(measure(g).percent).toBe(100);
}
test("stage order, dirt balance and moisture", () => {
  const g = fresh();
  expect(advance(g)).toBe(false);
  cover(g);
  expect(g.water[500]).toBe(1);
  advance(g);
  cover(g);
  expect(g.foam[500]).toBe(1);
  advance(g);
  const embedded = g.bound[500];
  cover(g);
  expect(g.bound[500]).toBeLessThan(embedded);
  expect(remaining(g)).toBeCloseTo(g.total, 3);
  advance(g);
  apply(g, 0, 0, 128, 192);
  expect(measure(g).percent).toBe(0);
  const tmp = scratch(g);
  for (let pass = 0; pass < 3; pass++)
    for (let x = 21; x < 128; x += 43)
      stepBlade(
        g,
        {
          x0: x,
          x,
          y0: 0,
          y: 193,
          nx: 0,
          ny: 1,
          dt: 1 / 30,
          contact: true,
          halfWidth: 22,
        },
        tmp,
        result(),
      );
  expect(advance(g)).toBe(true);
  expect(g.stage).toBe(4);
  cover(g);
  expect(g.foam[500]).toBe(0);
  expect(g.water[500]).toBe(1);
  advance(g);
  cover(g);
  expect(g.water[500]).toBeCloseTo(0.34);
  advance(g);
  cover(g);
  expect(g.water[500]).toBe(0);
  expect(advance(g)).toBe(false);
});
test("saved treatment, coverage and suspended slurry survive a reload", () => {
  const g = fresh();
  cover(g);
  advance(g);
  apply(g, 5, 10, 60, 108);
  const before = measure(g);
  apply(g, 5, 10, 60, 108);
  expect(measure(g)).toEqual(before);
  const restored = decode(encode(g));
  expect(measure(restored)).toEqual(before);
  expect(encode(restored)).toEqual(encode(g));
  expect(restored.stage).toBe(1);
});
test("invalid snapshots rejected", () => {
  for (const s of ["{}", "[1,2]", "[3,0]", "[1,8]", "bad"])
    expect(() => decode(s)).toThrow();
});
test("heavy jobs bloom first and must clear the extra soil before prewash", () => {
  const g = fresh(true);
  expect(g.stage).toBe(7);
  apply(g, 10, 10, 10, 80);
  expect(g.foam[10 * 128 + 10]).toBe(1);
  expect(g.foam[127]).toBe(0);
  expect(advance(g)).toBe(false);
  cover(g);
  expect(advance(g)).toBe(true);
  const resumed = decode(encode(g));
  expect(resumed.stage).toBe(8);
  cover(resumed);
  expect(advance(resumed)).toBe(true);
  expect(resumed.stage).toBe(0);
  expect(resumed.foam.some(Boolean)).toBe(false);
  expect(resumed.total).toBeCloseTo(fresh().total, 2);
  expect(decode(encode(resumed)).heavy).toBe(true);
});
test.each([0, 1, 2, 4, 5, 6, 7, 8])(
  "stage %i requires every cell including the last corner",
  (stage) => {
    const g = fresh(stage >= 7);
    g.stage = stage;
    for (const missing of [2458, 300, 1]) {
      g.coverage.fill(1);
      g.coverage.fill(0, 0, missing);
      const before = encode(g);
      expect(measure(g).percent).toBeLessThan(100);
      expect(measure(g).spot).toBeGreaterThanOrEqual(0);
      expect(advance(g)).toBe(false);
      expect(encode(g)).toBe(before);
    }
    expect(measure(g).percent).toBe(99.9);
    apply(g, 0, 0, 0, 0);
    expect(measure(g)).toEqual({ percent: 100, spot: -1 });
  },
);
