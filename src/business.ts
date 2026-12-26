import { orders } from "./orders";
export const clients = [
  [
    "Mira",
    "Café owner",
    "A tray of coffee landed on this just before closing. Can you save it?",
  ],
  [
    "Dev",
    "Music teacher",
    "This belongs in my teaching room. I’m paying for the clean myself.",
  ],
  [
    "Isha",
    "Gallery curator",
    "We open our new exhibition this weekend. I want the colours back.",
  ],
  [
    "Sam",
    "Dog walker",
    "Three muddy paws and one very long afternoon. What will it cost?",
  ],
  [
    "Nora",
    "Librarian",
    "It’s for the children’s reading corner. Our budget is tight.",
  ],
  [
    "Kai",
    "Hotel manager",
    "This is from our lobby. I’m happy to pay for a thorough job.",
  ],
  [
    "Asha",
    "Florist",
    "My assistant knocked over a planter. Please get the soil out.",
  ],
  [
    "Leo",
    "Chef",
    "This was my grandmother’s. I’d love to see it looking fresh again.",
  ],
] as const;
export type Phase =
  | "visit"
  | "quote"
  | "counter"
  | "lost"
  | "signed"
  | "unroll"
  | "wash"
  | "roll"
  | "store"
  | "stored"
  | "pickup"
  | "paid"
  | "free";
export function business() {
  return {
    phase: "visit" as Phase,
    visit: 0,
    sequence: 0,
    nextRug: -1,
    waiting: [] as {
      id: number;
      visit: number;
      price: number;
      bonus: number;
      heavy: boolean;
    }[],
    bargaining: false,
    shelf: [] as {
      visit: number;
      id: number;
      price: number;
      bonus: number;
      heavy: boolean;
    }[],
    reputation: 0,
    lost: 0,
    price: 0,
    bonus: 0,
    cash: 0,
    expenses: 0,
    paid: 0,
    history: [] as string[],
    seed: Math.floor(Math.random() * 1000000),
  };
}
export type Book = ReturnType<typeof business>;
export function offer(b: Book, id: number, heavy: boolean) {
  const who = b.visit % clients.length;
  const rate = orders[id].fee + (heavy ? 25 : 0);
  const supplies = Math.round(rate * 0.24);
  const fair = rate + supplies;
  const premium = Math.round(fair * 1.42);
  const community = Math.round(fair * 0.66);
  const roll = (Math.imul(b.seed + 31 * b.visit, 2654435761) >>> 0) % 100;
  const chance =
    [32, 14, 56, 26, 9, 62, 31, 46][who] + Math.min(18, b.reputation);
  const counter = Math.round(fair * 1.12);
  return {
    who,
    customer: clients[who],
    supplies,
    fair,
    premium,
    community,
    counter,
    roll,
    chance,
  };
}
export function bid(
  b: Book,
  o: ReturnType<typeof offer>,
  choice: "premium" | "fair" | "community" | "counter" | "insist",
) {
  if (
    b.phase === "counter"
      ? !["counter", "insist", "community"].includes(choice)
      : b.phase !== "quote" || choice === "counter" || choice === "insist"
  )
    return;
  if (
    (choice === "insist" && o.roll >= o.chance + 7) ||
    (choice === "premium" && o.roll >= o.chance + 32)
  ) {
    b.lost++;
    b.phase = "lost";
    return;
  }
  if (choice === "premium" && o.roll >= o.chance) {
    b.phase = "counter";
    return;
  }
  b.price = choice === "insist" ? o.premium : o[choice];
  b.bonus = choice === "community" ? 4 : choice === "fair" ? 2 : 1;
  b.phase = "signed";
}
export function settle(b: Book, id: number, heavy: boolean) {
  if (b.phase !== "pickup" || !b.price) return 0;
  b.phase = "paid";
  return recordSale(b, id, heavy, b);
}
export function shelfSale(b: Book, visit: number) {
  const i = b.shelf.findIndex((t) => t.visit === visit);
  if (i < 0) return 0;
  const [ticket] = b.shelf.splice(i, 1);
  return recordSale(b, ticket.id, ticket.heavy, ticket);
}
function recordSale(
  b: Book,
  id: number,
  heavy: boolean,
  contract: Pick<Book, "visit" | "price" | "bonus">,
) {
  const o = offer({ ...b, visit: contract.visit }, id, heavy);
  const net = contract.price - o.supplies;
  b.cash += contract.price;
  b.expenses += o.supplies;
  b.paid++;
  b.reputation += contract.bonus;
  b.history.unshift(
    o.customer[0] + " · " + orders[id].name + " · +" + net + " cr",
  );
  b.history.length = Math.min(5, b.history.length);
  return net;
}

export function stock(b: Book, id: number, heavy: boolean) {
  if (
    b.phase !== "store" ||
    b.shelf.length >= 3 ||
    b.shelf.some((t) => t.visit === b.visit)
  )
    return;
  b.shelf.push({ visit: b.visit, id, heavy, price: b.price, bonus: b.bonus });
  b.phase = "stored";
}
export function collect(b: Book, i: number) {
  if (!["stored", "paid", "lost"].includes(b.phase) || !b.shelf[i]) return;
  const [t] = b.shelf.splice(i, 1);
  b.visit = t.visit;
  b.price = t.price;
  b.bonus = t.bonus;
  b.phase = "pickup";
  return t;
}

// Book intake independently of the contract on the wash floor.
export function prospect(b: Book) {
  const id = (b.nextRug + 1) % orders.length;
  const customer = {
    ...b,
    visit: b.sequence + 1,
    phase: (b.bargaining ? "counter" : "quote") as Phase,
    price: 0,
    bonus: 0,
  };
  return { id, customer, terms: offer(customer, id, orders[id].heavy) };
}
export function reserve(b: Book, choice: Parameters<typeof bid>[2]) {
  if (b.waiting.length >= 3) return;
  const { id, customer, terms } = prospect(b);
  bid(customer, terms, choice);
  b.bargaining = customer.phase === "counter";
  if (customer.phase === "signed" || customer.phase === "lost") {
    b.sequence = customer.visit;
    b.nextRug = id;
    b.lost = customer.lost;
    if (customer.phase === "signed")
      b.waiting.push({
        id,
        heavy: orders[id].heavy,
        visit: customer.visit,
        price: customer.price,
        bonus: customer.bonus,
      });
  }
  return customer;
}
export function startReserved(b: Book) {
  if (!b.waiting.length || b.shelf.length >= 3) return;
  const t = b.waiting.shift()!;
  b.visit = t.visit;
  b.price = t.price;
  b.bonus = t.bonus;
  b.phase = "unroll";
  return t;
}
