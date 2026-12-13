import { createContext } from "react";
export const Store = createContext(null);
export const toggleId = (ids, id) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
export const totalQty = (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0);
export const priceAt = (item, now) =>
  item.saleEndsAt && now >= item.saleEndsAt ? item.oldPrice : item.price;
export function createOrder(items, total) {
  const date = new Date().toISOString();
  return {
    id: "TS-" + crypto.randomUUID().slice(0, 12).replace("-", "").toUpperCase(),
    date,
    total,
    quantity: totalQty(items),
    product: items.map((i) => i.name + " × " + i.quantity).join(", "),
    status: "Processing",
    history: [{ status: "Processing", date, description: "Order received." }],
  };
}
