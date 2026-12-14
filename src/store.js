import { createContext } from "react";
export const Store = createContext(null);
export const toggleId = (ids, id) =>
  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
export const totalQty = (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0);
export const priceAt = (item, now) =>
  item.saleEndsAt && now >= item.saleEndsAt ? item.oldPrice : item.price;
// Emails are compared in one normalized form: trimmed and lowercase.
export const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";
// Demo session shape: { fullName, email }. Anything else is treated as logged out.
export const isValidSession = (user) =>
  Boolean(user) &&
  typeof user === "object" &&
  typeof user.email === "string" &&
  normalizeEmail(user.email) !== "";
// Only orders that have an owner equal to this email are returned.
// Old orders without `userEmail` never match anyone.
export const ordersForUser = (orders, email) => {
  const owner = normalizeEmail(email);
  if (!owner || !Array.isArray(orders)) return [];
  return orders.filter(
    (order) => order && normalizeEmail(order.userEmail) === owner,
  );
};
// `userEmail` is optional: guest orders are saved without an owner.
export function createOrder(items, total, userEmail) {
  const date = new Date().toISOString();
  const owner = normalizeEmail(userEmail);
  return {
    id: "TS-" + crypto.randomUUID().slice(0, 12).replace("-", "").toUpperCase(),
    date,
    total,
    quantity: totalQty(items),
    product: items.map((i) => i.name + " × " + i.quantity).join(", "),
    items: items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: i.lineTotal,
    })),
    ...(owner ? { userEmail: owner } : {}),
    status: "Processing",
    history: [{ status: "Processing", date, description: "Order received." }],
  };
}
