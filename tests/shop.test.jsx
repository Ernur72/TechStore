import App from "../src/App";
import { it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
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

it("includes both price boundaries and resets an invalid range", async () => {
  const user = userEvent.setup();
  show(<Products products={items} />);
  const min = screen.getByLabelText(/Цена от/);
  const max = screen.getByLabelText(/Цена до/);
  await user.type(min, String(items[0].price));
  await user.type(max, String(items[0].price));
  expect(screen.getByText(items[0].name)).toBeVisible();
  expect(screen.queryByText(items[1].name)).toBeNull();
  await user.clear(max);
  await user.type(max, "1");
  expect(screen.getByRole("alert")).toBeVisible();
  await user.click(screen.getByText("Сбросить фильтры"));
  expect(screen.getAllByRole("article")).toHaveLength(items.length);
});

it("keeps products when removal or clearing is cancelled", async () => {
  const user = userEvent.setup();
  const remove = vi.fn();
  const clear = vi.fn();
  vi.stubGlobal("confirm", vi.fn().mockReturnValue(false));
  show(<Cart onRemove={remove} onClearCart={clear}/>, {cartItems:[{...items[0],quantity:1}]});
  await user.click(screen.getByText("Remove"));
  await user.click(screen.getByText("Clear Cart"));
  expect(remove).not.toHaveBeenCalled();
  expect(clear).not.toHaveBeenCalled();
  window.confirm.mockReturnValue(true);
  await user.click(screen.getByText("Remove"));
  expect(remove).toHaveBeenCalledWith(items[0].id);
});

it("persists the discounted total after checkout", async () => {
  const user = userEvent.setup();
  const clear = vi.fn();
  const {container} = show(<Cart onClearCart={clear}/>, {cartItems:[{...items[0],price:10000,quantity:2}]});
  const promo = screen.getByLabelText("Promo code");
  await user.type(promo,"wrong");
  expect(screen.getByText(/Invalid code/)).toBeVisible();
  await user.clear(promo);
  await user.type(promo," tech10 ");
  expect(screen.getByText(/10% off ·/)).toBeVisible();
  for (const [name,value] of Object.entries({
    fullName:"Demo User",email:"test@example.com",phone:"77712345678",address:"Demo street",city:"Almaty"
  })) await user.type(container.querySelector('[name="'+name+'"]'),value);
  await user.click(screen.getByText("Place Order"));
  expect(JSON.parse(localStorage.getItem("techstore_orders"))[0].total).toBe(18000);
  expect(clear).toHaveBeenCalledOnce();
});

it("navigates between Products, About and Home without reloading the catalog", async () => {
  const user = userEvent.setup();
  const scroll = vi.fn();
  vi.stubGlobal("scrollTo", scroll);
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => items })));
  render(
    <MemoryRouter initialEntries={["/products"]}>
      <App />
    </MemoryRouter>,
  );
  await screen.findByText("Beats Solo 4");
  await user.click(screen.getByRole("button", { name: "About Us" }));
  expect(screen.getByText("Technology for Everyday Life")).toBeInTheDocument();
  expect(screen.queryByText("Explore Products")).not.toBeInTheDocument();
  expect(scroll).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: "instant" });
  const header = within(screen.getByRole("banner"));
  await user.click(header.getByRole("button", { name: "Home" }));
  await user.click(await screen.findByText("Explore Products"));
  expect(screen.queryByText("Discover the future")).not.toBeInTheDocument();
  expect(screen.queryByText("Explore Products")).not.toBeInTheDocument();
  expect(screen.getByText("Beats Solo 4")).toBeInTheDocument();
  await user.click(header.getByRole("button", { name: "About Us" }));
  await user.click(header.getByRole("button", { name: "Products" }));
  expect(screen.queryByText("Loading products…")).not.toBeInTheDocument();
  expect(screen.getByText("Beats Solo 4")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});
