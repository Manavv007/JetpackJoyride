export const orders = [
  {
    name: "Indigo Runner",
    fee: 95,
    heavy: true,
    style: "Palmettes",
    ink: "#124666",
  },
  {
    name: "Midnight Garden",
    fee: 105,
    heavy: false,
    style: "Navy floral",
    ink: "#142549",
  },
  {
    name: "Sun Court",
    fee: 120,
    heavy: false,
    style: "Round medallion",
    ink: "#ac442d",
  },
  {
    name: "Ivory Dunes",
    fee: 135,
    heavy: true,
    style: "Deep pile",
    ink: "#ebd6ae",
  },
  {
    name: "Glass Orchard",
    fee: 150,
    heavy: true,
    style: "Scalloped mosaic",
    ink: "#138576",
  },
  {
    name: "Royal Archive",
    fee: 275,
    heavy: true,
    style: "Two-sided heirloom",
    ink: "#732341",
  },
];
export function inside(id: number, x: number, y: number) {
  if (id === 2) return Math.hypot(x, y) <= 63;
  if (id === 4)
    return (
      Math.abs(y) < 88 + 6 * Math.cos(x * 0.22) &&
      Math.abs(x) < 57 + 6 * Math.cos(y * 0.22)
    );
  return true;
}
export function studio() {
  return {
    id: 0,
    back: false,
    frontHeavy: false,
    credits: 0,
    delivered: orders.map(() => 0),
    owned: [false, false, false],
    enabled: [false, false, false],
    mute: false,
    sensitivity: 100,
    still: false,
    lite: false,
  };
}
export type Studio = ReturnType<typeof studio>;
export const upgrades = ["Wide blade", "Wide jet", "Quiet extractor"];
export const prices = [200, 240, 150];
export function toggle(s: Studio, i: number) {
  if (!s.owned[i]) {
    if (s.credits < prices[i]) return;
    s.credits -= prices[i];
    s.owned[i] = true;
  }
  s.enabled[i] = !s.enabled[i];
}
export function payout(s: Studio, heavy: boolean) {
  return orders[s.id].fee + (s.back ? (s.frontHeavy ? 25 : 0) : heavy ? 25 : 0);
}
export function deliver(s: Studio, heavy: boolean) {
  if (s.id === 5 && !s.back) {
    s.frontHeavy = heavy;
    s.back = true;
    return;
  }
  s.credits += payout(s, heavy);
  s.delivered[s.id]++;
  s.frontHeavy = false;
  s.back = false;
  s.id = (s.id + 1) % orders.length;
}
