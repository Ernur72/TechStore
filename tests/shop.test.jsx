import { it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { Store, toggleId, totalQty, priceAt, createOrder } from "../src/store";
import ProductCard from "../src/components/ProductCard";
import Cart from "../src/components/Cart";
import Products from "../src/components/Products";
import OrderTracking from "../src/components/OrderTracking";
import CatalogData from "../src/components/CatalogData";
import items from "../public/api/products.json";
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});
function show(ui, values = {}) {
  return render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Store.Provider value={{ favorites: [], cartItems: [], ...values }}>
        {ui}
      </Store.Provider>
    </MemoryRouter>,
  );
}
// Unit
it("toggles without mutating the favorites list", () => {
  const original = [2];
  expect(toggleId(original, 1)).toEqual([2, 1]);
  expect(toggleId(original, 2)).toEqual([]);
  expect(original).toEqual([2]);
});
it("counts units across multiple lines", () =>
  expect(totalQty([{ quantity: 3 }, { quantity: 2 }])).toBe(5));
it("restores regular price at the exact deadline", () => {
  const item = { price: 90, oldPrice: 100, saleEndsAt: 10 };
  expect(priceAt(item, 9)).toBe(90);
  expect(priceAt(item, 10)).toBe(100);
});
it("creates unique orders with a dated first event", () => {
  const a = createOrder([{ name: "Phone", quantity: 2 }], 120);
  expect(a.id).not.toBe(createOrder([], 0).id);
  expect(a.history[0].date).toBe(a.date);
  expect(a.status).toBe("Processing");
});
// Components
it("shows a meaningful image and name", () => {
  show(<ProductCard product={items[0]} />);
  expect(screen.getByRole("img", { name: items[0].name })).toBeVisible();
});
it("blocks incomplete checkout", () => {
  show(<Cart />, { cartItems: [{ ...items[0], quantity: 1 }] });
  expect(screen.getByRole("button", { name: "Place Order" })).toBeDisabled();
});
it("handles empty API results", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => [] })),
  );
  show(<CatalogData render={() => null} />);
  expect(await screen.findByText("No products available.")).toBeVisible();
});
it("offers retry after a failed response", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false, status: 500 })),
  );
  show(<CatalogData render={() => null} />);
  expect(await screen.findByRole("button", { name: "Retry" })).toBeVisible();
});
// Interactions
it("filters by category", async () => {
  const user = userEvent.setup();
  show(<Products products={items} />);
  await user.selectOptions(
    screen.getByLabelText("Фильтр по категории"),
    "Laptops",
  );
  expect(screen.getByText(items[1].name)).toBeVisible();
  expect(screen.queryByText(items[0].name)).toBeNull();
});
it("finds one order and persists the next status", async () => {
  const user = userEvent.setup();
  show(<OrderTracking />);
  await user.type(screen.getByLabelText("Order ID"), "ts-1001");
  expect(screen.queryByText("TS-1002")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Update Order Status" }));
  expect(JSON.parse(localStorage.getItem("techstore_orders"))[0].status).toBe(
    "Shipped",
  );
});
it("adds the chosen product to cart", async () => {
  const add = vi.fn();
  show(<ProductCard product={items[1]} onAddToCart={add} />);
  await userEvent.click(screen.getByRole("button", { name: "Add to Cart" }));
  expect(add).toHaveBeenCalledWith(items[1]);
});
