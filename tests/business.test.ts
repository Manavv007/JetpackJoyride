import { shelfSale, reserve, prospect, startReserved } from "../src/business";
import { test, expect } from "vitest";
import { business, bid, stock, collect, settle, offer } from "../src/business";
import { orders } from "../src/orders";
test("all 26 rugs yield positive margins and distinct quotes", () => {
  const b = business();
  orders.forEach((o, i) => {
    const t = offer(b, i, o.heavy);
    expect(t.community).toBeGreaterThan(t.supplies);
    expect(t.fair - t.supplies).toBe(o.fee + (o.heavy ? 25 : 0));
    expect(t.counter).toBeGreaterThan(t.fair);
    expect(t.premium).toBeGreaterThan(t.counter);
  });
});
test("a held price can win or lose, counteroffer cannot reroll on reload", () => {
  for (const roll of [0, 35, 47, 99]) {
    const b = business();
    b.phase = "quote";
    const o = { ...offer(b, 0, true), roll };
    bid(b, o, "premium");
    if (roll === 35 || roll === 47) {
      expect(b.phase).toBe("counter");
      bid(b, o, "insist");
    }
    expect(b.phase).toBe(roll < 40 ? "signed" : "lost");
    expect(b.price).toBe(roll < 40 ? o.premium : 0);
    expect(offer(b, 0, true).roll).toBe(
      offer(JSON.parse(JSON.stringify(b)), 0, true).roll,
    );
  }
});
test("three shelves, out-of-order pickup and single settlement", () => {
  const b = business();
  for (let i = 0; i < 3; i++) {
    b.phase = "quote";
    b.visit = i;
    bid(b, offer(b, i, false), i === 1 ? "community" : "fair");
    b.phase = "store";
    stock(b, i, false);
  }
  expect(b.shelf.length).toBe(3);
  expect(b.cash).toBe(0);
  const t = collect(b, 1)!;
  expect(t.id).toBe(1);
  expect(settle(b, t.id, t.heavy)).toBe(t.price - offer(b, 1, false).supplies);
  expect(settle(b, t.id, t.heavy)).toBe(0);
  expect(b.reputation).toBe(4);
  expect(b.shelf.map((t) => t.id)).toEqual([0, 2]);
  expect(b.cash).toBe(t.price);
});
test("counter pickup preserves a live wash contract", () => {
  const b = business();
  b.phase = "wash";
  b.visit = 2;
  b.price = 190;
  b.bonus = 4;
  b.shelf.push({ id: 0, heavy: true, visit: 0, price: 149, bonus: 2 });
  expect(shelfSale(b, 0)).toBe(120);
  expect(shelfSale(b, 0)).toBe(0);
  expect(b).toMatchObject({
    phase: "wash",
    visit: 2,
    price: 190,
    bonus: 4,
    paid: 1,
    reputation: 2,
    shelf: [],
  });
});
test("new bookings survive a reload and keep agreed rates in arrival order", () => {
  const b = business();
  b.phase = "wash";
  b.nextRug = 0;
  b.price = 149;
  for (let i = 0; i < 3; i++) reserve(b, i === 1 ? "community" : "fair");
  expect(b.price).toBe(149);
  expect(b.phase).toBe("wash");
  expect(b.waiting.map((t) => t.id)).toEqual([1, 2, 3]);
  expect(reserve(b, "premium")).toBeUndefined();
  const saved = JSON.parse(JSON.stringify(b));
  for (const t of b.waiting) {
    expect(startReserved(saved)).toEqual(t);
    expect(saved.price).toBe(t.price);
    expect(saved.visit).toBe(t.visit);
    expect(saved.phase).toBe("unroll");
  }
  expect(saved.cash).toBe(0);
  expect(prospect(saved).id).toBe(4);
});
test("counteroffers keep their place and a rejection moves the line", () => {
  const b = business();
  b.nextRug = 0;
  for (let seed = 0; seed < 500; seed++) {
    b.seed = seed;
    const t = prospect(b).terms;
    if (t.roll >= t.chance + 7 && t.roll < t.chance + 32) break;
  }
  reserve(b, "premium");
  expect(b.bargaining).toBe(true);
  reserve(b, "insist");
  expect(b.lost).toBe(1);
  expect(b.waiting).toEqual([]);
  expect(prospect(b).id).toBe(2);
});
