import { test, expect } from "vitest";
import { fresh, apply, measure, advance, decode, encode } from "../src/wash";
import { orders, deliver, studio, toggle } from "../src/orders";
import { stepBlade } from "../src/sim/blade";
import { scratch, result, remaining } from "../src/sim/contracts";

test.each(orders.map((_, i) => i))(
  "order %i and repeat both fully reachable",
  (id) => {
    for (const variant of [0, 1]) {
      let g = fresh(orders[id].heavy, id, variant);
      const tmp = scratch(g);
      for (let step = 0; step < 9; step++) {
        if (g.stage === 3) {
          expect(g.total).toBeCloseTo(remaining(g), 2);
          for (let pass = 0; pass < 3; pass++)
            for (const x of [21, 64, 107])
              stepBlade(
                g,
                {
                  x0: x,
                  x,
                  y0: 0,
                  y: 193,
                  nx: 0,
                  ny: 1,
                  halfWidth: 22,
                  dt: 0.03,
                  contact: true,
                },
                tmp,
                result(),
              );
        } else for (const x of [21, 64, 107]) apply(g, x, 0, x, 192);
        expect(measure(g).percent).toBe(100);
        if (g.stage === 6) break;
        expect(advance(g)).toBe(true);
        if (g.stage === 3) g = decode(encode(g), id, variant);
      }
      expect(g.stage).toBe(6);
    }
  },
);
test("delivery ledger, optional upgrades and heirloom", () => {
  const s = studio();
  deliver(s, true);
  toggle(s, 0);
  expect(s.owned[0]).toBe(false);
  deliver(s, false);
  toggle(s, 0);
  expect(s.credits).toBe(25);
  const saved = JSON.parse(JSON.stringify(s));
  toggle(saved, 0);
  expect(saved.credits).toBe(25);
  expect(saved.enabled[0]).toBe(false);
  saved.id = 5;
  deliver(saved, true);
  expect(saved.credits).toBe(25);
  expect(saved.back).toBe(true);
  deliver(saved, false);
  expect(saved.credits).toBe(325);
  expect(saved.delivered[5]).toBe(1);
});

test.each([2, 4])(
  "runoff outside shape %i still needs to reach the drain",
  (id) => {
    const g = fresh(false, id);
    g.stage = 3;
    const tmp = scratch(g),
      r = result();
    const s = {
      x0: 64,
      x: 64,
      y0: 0,
      y: 150,
      nx: 0,
      ny: 1,
      halfWidth: 64,
      dt: 0.03,
      contact: true,
    };
    stepBlade(g, s, tmp, r);
    expect(r.slurry).toBe(0);
    expect(measure(g).percent).toBe(0);
    expect(g.slurry.some((v, i) => !g.active[i] && v > 0)).toBe(true);
    stepBlade(g, { ...s, y0: 150, y: 193 }, tmp, r);
    expect(r.slurry).toBeGreaterThan(0);
  },
);
