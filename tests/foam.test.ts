import { test, expect } from "vitest";
import { fresh } from "../src/wash";
import { bubbles, rebuildBubbles } from "../src/bubbles";

test("foam banks follow local treatment and persist across pickup", () => {
  const g = fresh(true);
  g.foam.fill(1, 0, 128 * 96);
  rebuildBubbles(g);
  const patch = bubbles.geometry.getAttribute("patchData");
  const heights = () =>
    Array.from({ length: patch.count }, (_, i) => patch.getY(i));
  const acid = heights();
  expect(Math.max(...acid.slice(0, 129 * 96))).toBe(0);
  expect(Math.max(...acid)).toBeGreaterThan(0.15);
  g.stage = 8;
  rebuildBubbles(g);
  expect(heights()).toEqual(acid);
  g.foam.fill(0.09);
  rebuildBubbles(g);
  expect(bubbles.visible).toBe(false);
  expect(Math.max(...heights())).toBe(0);
});
