import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import OrderTracking from "../src/components/OrderTracking";

const storageKey = "techstore_orders";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function order(id, status, extra = {}) {
  return {
    id,
    product: "Example Phone × 2",
    quantity: 2,
    total: 200,
    date: "2026-11-20T10:30:00.000Z",
    status,
    items: [
      {
        name: "Example Phone",
        quantity: 2,
        unitPrice: 100,
        lineTotal: 200,
      },
    ],
    history: [
      {
        status: "Processing",
        date: "2026-11-20T10:30:00.000Z",
        description: "Order received.",
      },
    ],
    ...extra,
  };
}

function showTracking(orders) {
  localStorage.setItem(storageKey, JSON.stringify(orders));
  return render(
    <MemoryRouter>
      <OrderTracking />
    </MemoryRouter>,
  );
}

it("shows structured products, quantity, total, date, and status", () => {
  showTracking([order("TS-ALPHA", "Shipped")]);

  const card = screen
    .getByRole("heading", { name: "TS-ALPHA" })
    .closest(".order-card");
  expect(card).toHaveTextContent("Example Phone × 2");
  expect(card).toHaveTextContent("Shipped");
  expect(card).toHaveTextContent("200 ₸");
  expect(card).toHaveTextContent("2");
  expect(card).toHaveTextContent("Nov");
});

it("searches structured product names as well as order IDs", async () => {
  const user = userEvent.setup();
  showTracking([
    order("TS-PHONE", "Processing"),
    order("TS-AUDIO", "Delivered", {
      product: "Wireless Headphones",
      items: [{ name: "Wireless Headphones", quantity: 1 }],
    }),
  ]);

  await user.type(
    screen.getByRole("textbox", { name: "Order ID" }),
    "headphones",
  );

  expect(screen.getByRole("heading", { name: "TS-AUDIO" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "TS-PHONE" })).toBeNull();
});

it("filters orders by an existing status", async () => {
  const user = userEvent.setup();
  showTracking([
    order("TS-PROCESSING", "Processing"),
    order("TS-DELIVERED", "Delivered"),
  ]);

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Filter by status" }),
    "Delivered",
  );

  expect(screen.getByRole("heading", { name: "TS-DELIVERED" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "TS-PROCESSING" })).toBeNull();
});

it("shows a distinct empty history state", () => {
  showTracking([]);

  expect(screen.getByText("No orders in your history yet")).toBeVisible();
});

it("handles malformed stored order collections without crashing", () => {
  showTracking({ unexpected: true });

  expect(screen.getByText("No orders in your history yet")).toBeVisible();
});

it("continues displaying legacy text-only order records", () => {
  showTracking([
    order("TS-LEGACY", "Processing", {
      product: "Older product record",
      items: undefined,
    }),
  ]);

  expect(screen.getByText("Older product record")).toBeVisible();
});

it("uses collision-free keys and updates only the selected order without an ID", async () => {
  const user = userEvent.setup();
  showTracking([
    null,
    order(undefined, "Processing", {
      product: "No-ID Phone",
      items: [{ name: "No-ID Phone", quantity: 1 }],
    }),
    order(undefined, "Processing", {
      product: "No-ID Tablet",
      items: [{ name: "No-ID Tablet", quantity: 1 }],
    }),
  ]);

  const phoneCard = screen.getByText(/No-ID Phone/).closest(".order-card");
  const tabletCard = screen.getByText(/No-ID Tablet/).closest(".order-card");

  expect(
    within(phoneCard).getByRole("heading", { name: "ID unavailable" }),
  ).toBeVisible();
  expect(
    within(tabletCard).getByRole("heading", { name: "ID unavailable" }),
  ).toBeVisible();

  await user.click(
    within(phoneCard).getByRole("button", { name: "Update Order Status" }),
  );

  expect(phoneCard).toHaveTextContent("Shipped");
  expect(tabletCard).toHaveTextContent("Processing");
  const savedOrders = JSON.parse(localStorage.getItem(storageKey));
  expect(savedOrders[1]).not.toHaveProperty("id");
  expect(savedOrders[1].status).toBe("Shipped");
  expect(savedOrders[2].status).toBe("Processing");
});

it("keeps unknown order statuses unchanged and disables status updates", async () => {
  const user = userEvent.setup();
  showTracking([order("TS-UNKNOWN", "Queued")]);

  const card = screen
    .getByRole("heading", { name: "TS-UNKNOWN" })
    .closest(".order-card");
  const updateButton = within(card).getByRole("button", {
    name: "Status unavailable",
  });

  expect(within(card).getByText("Unknown")).toBeVisible();
  expect(updateButton).toBeDisabled();
  await user.click(updateButton);

  expect(card).toHaveTextContent("Unknown");
  expect(JSON.parse(localStorage.getItem(storageKey))[0].status).toBe(
    "Queued",
  );
});
