// Prices are stored in whole tenge. Round once for the entire basket.
export function promoDiscount(subtotal, code) {
  return code.trim().toUpperCase() === "TECH10" ? Math.round(subtotal / 10) : 0;
}
