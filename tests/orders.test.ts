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
