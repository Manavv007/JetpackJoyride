import { business } from "./business";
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
  ...[
    "Cedar Crossing|Kilim diamonds|964726|e9b86b|133e43|rectangle",
    "Lagoon|Overlapping waves|104366|70dbca|ffdfa0|oval",
    "Marigold|Lotus mandala|a13e25|ffd578|642239|round",
    "Atlas Ridge|Mountain bands|193648|f6e7bf|d87a43|clipped",
    "Jade Palace|Interlocking knots|104c3f|e7c788|419988|runner",
    "Honey Market|Honeycomb|493328|edaa41|fff1c0|hexagon",
    "Sakura Mist|Cherry blossom|402948|ffc3be|ac5269|oval",
    "Ocean Steps|Art deco fans|153555|68aac0|f7cb76|rectangle",
    "Rose Window|Stained glass|332550|ee9876|69cabb|flower",
    "Copper Trail|Stepped crosses|773729|f9db95|36716e|runner",
    "Winter Birch|Herringbone|e7e2cc|264859|b27b53|rectangle",
    "Peacock Court|Feather eyes|103f50|58c1a3|ffca58|clipped",
    "Sunset Mesa|Desert horizon|9a4335|ffcd81|39305c|arch",
    "Mint Pavilion|Eight-point tiles|c4dfc9|193c49|ba6b44|hexagon",
    "Moon Tide|Concentric ripples|232a51|e9d9a9|5289a8|round",
    "Orchid Walk|Flower trellis|72294a|f6d0a7|cc6682|arch",
    "Ember Loom|Braided stripes|351e29|f59c58|b04132|runner",
    "Sea Glass|Terrazzo|125659|abd7b3|f5bc86|oval",
    "Midnight Sun|Sunburst|212849|ecba62|c84a3e|flower",
    "Crown Jewels|Faceted gems|422047|ffd097|27998f|clipped",
  ].map((row, i) => {
    const [name, style, ink, gold, accent, shape] = row.split("|");
    return {
      name,
      style,
      ink: "#" + ink,
      gold: "#" + gold,
      accent: "#" + accent,
      shape,
      fee: 120 + 5 * Math.floor(i / 2),
      heavy: i % 3 !== 0,
    };
  }),
];
export function shapeOf(id: number) {
  const o = orders[id];
  return id === 2
    ? "round"
    : id === 4
      ? "scallop"
      : o && "shape" in o
        ? o.shape
        : "rectangle";
}
export function inside(id: number, x: number, y: number) {
  const a = Math.abs(x),
    b = Math.abs(y);
  switch (shapeOf(id)) {
    case "round":
      return Math.hypot(x, y) <= 63;
    case "oval":
      return (a / 63) ** 2 + (b / 95) ** 2 <= 1;
    case "clipped":
      return a + b <= 130;
    case "runner":
      return a <= 47;
    case "hexagon":
      return b + a * 0.68 <= 95;
    case "flower":
      return Math.hypot(x, y) <= 58 + 5 * Math.cos(10 * Math.atan2(y, x));
    case "arch":
      return y < 32 || Math.hypot(x, y - 32) <= 64;
  }
  if (id === 4)
    return (
      Math.abs(y) < 88 + 6 * Math.cos(x * 0.22) &&
      Math.abs(x) < 57 + 6 * Math.cos(y * 0.22)
    );
  return true;
}
export function studio() {
  return {
    book: business(),
    id: 0,
    back: false,
    frontHeavy: false,
    credits: 0,
    delivered: orders.map(() => 0),
    owned: upgrades.map(() => false),
    enabled: upgrades.map(() => false),
    mute: false,
    sensitivity: 100,
    still: false,
    lite: false,
  };
}
export type Studio = ReturnType<typeof studio>;
// IDs are stable. The first three slots belong to the original shop.
export const upgrades = [
  ["Wide blade", 300, 2, "Sweep a 36% wider strip."],
  ["Wide jet", 350, 2, "32% wider prewash and rinse fan."],
  ["Quiet extractor", 225, 1, "Reduce suction noise by 62%."],
  ["Foam cannon", 375, 3, "Cover 40% more width with detergent."],
  ["Twin pour head", 425, 4, "Two streams for 42% wider acid coverage."],
  ["Flood extractor", 475, 5, "Lift water with a 46% wider suction head."],
  ["Turbo blower", 500, 6, "Dry a 38% wider path with dual fans."],
  ["Inspection lamp", 525, 7, "Track a missed patch from 50% progress."],
  ["Orbital polisher", 575, 8, "Scrub a 42% wider path with twin discs."],
  ["Steam brush", 625, 10, "Loosen 45% of embedded dirt during scrubbing."],
  ["Power blade", 750, 12, "Lift 40% more embedded dirt on each push."],
  ["Rinse manifold", 850, 15, "Wash a 90-cell strip on both rinses."],
] as const;
export const deliveries = (s: Studio) => s.delivered.reduce((a, b) => a + b, 0);
export function migrate(s: Studio) {
  s.book ??= { ...business(), phase: "free" };
  s.book.waiting ??= [];
  s.book.bargaining ??= false;
  if (
    !Array.isArray(s.delivered) ||
    ![6, orders.length].includes(s.delivered.length) ||
    !s.delivered.every((v) => Number.isSafeInteger(v) && v >= 0) ||
    !Array.isArray(s.owned) ||
    !Array.isArray(s.enabled) ||
    s.enabled.length !== s.owned.length ||
    ![3, upgrades.length].includes(s.owned.length)
  )
    throw Error("Bad studio");
  s.delivered = orders.map((_, i) => s.delivered[i] ?? 0);
  s.owned = upgrades.map((_, i) => s.owned[i] === true);
  s.enabled = upgrades.map((_, i) => s.owned[i] && s.enabled[i] === true);
  return s;
}
export function toggle(s: Studio, i: number) {
  if (!upgrades[i]) return;
  const [, cost, level] = upgrades[i];
  if (!s.owned[i]) {
    if (s.credits < cost || deliveries(s) < level) return;
    s.credits -= cost;
    s.owned[i] = true;
  }
  s.enabled[i] = !s.enabled[i];
}
export function radiusFor(stage: number, gear: boolean[]) {
  if ((stage === 4 || stage === 8) && gear[11]) return 45;
  if ([0, 4, 8].includes(stage) && gear[1]) return 33;
  if (stage === 1 && gear[3]) return 35;
  if (stage === 7 && gear[4]) return 34;
  if (stage === 5 && gear[5]) return 35;
  if (stage === 6 && gear[6]) return 36;
  if (stage === 2 && gear[8]) return 34;
  return [25, 25, 24, 0, 25, 24, 26, 24, 26][stage];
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
