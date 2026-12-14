import { it, expect, afterEach, vi, describe } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import App from "../src/App";
import Profile from "../src/components/Profile";
import Cart from "../src/components/Cart";
import {
  Store,
  createOrder,
  ordersForUser,
  normalizeEmail,
  isValidSession,
} from "../src/store";
import products from "../public/api/products.json";

const ORDERS_KEY = "techstore_orders";
const router = { v7_startTransition: true, v7_relativeSplatPath: true };

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

function order(id, userEmail, extra = {}) {
  return {
    id,
    ...(userEmail ? { userEmail } : {}),
    product: "Legacy Phone",
    quantity: 1,
    total: 1000,
    date: "2026-11-20T10:00:00.000Z",
    status: "Processing",
    history: [],
    ...extra,
  };
}

function showProfile(user) {
  return render(
    <MemoryRouter initialEntries={["/profile"]} future={router}>
      <Routes>
        <Route path="/profile" element={<Profile currentUser={user} />} />
        <Route path="/login" element={<h1>Login page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("order ownership helpers", () => {
  it("normalizes emails", () => {
    expect(normalizeEmail("  Demo@TechStore.COM ")).toBe("demo@techstore.com");
    expect(normalizeEmail(undefined)).toBe("");
  });

  it("stores a normalized owner and structured items on new orders", () => {
    const items = [{ name: "Phone", quantity: 2, unitPrice: 5, lineTotal: 10 }];
    const created = createOrder(items, 10, "  A@Mail.com ");
    expect(created.userEmail).toBe("a@mail.com");
    expect(created.items).toEqual(items);
    expect(created.product).toBe("Phone × 2");
  });

  it("leaves guest orders without an owner", () => {
    expect(createOrder([], 0)).not.toHaveProperty("userEmail");
  });

  it("never returns orders without an owner or with another owner", () => {
    const list = [
      order("A", "a@mail.com"),
      order("B", "b@mail.com"),
      order("LEGACY"),
      null,
    ];
    expect(ordersForUser(list, " A@MAIL.com ").map((o) => o.id)).toEqual(["A"]);
    expect(ordersForUser(list, "")).toEqual([]);
    expect(ordersForUser("broken", "a@mail.com")).toEqual([]);
  });

  it("accepts only sessions that have an email", () => {
    expect(isValidSession({ fullName: "A", email: "a@mail.com" })).toBe(true);
    expect(isValidSession({ fullName: "A" })).toBe(false);
    expect(isValidSession("x")).toBe(false);
    expect(isValidSession(null)).toBe(false);
  });
});

describe("Profile page", () => {
  it("redirects a logged-out visitor to Login", () => {
    showProfile(null);
    expect(screen.getByText("Login page")).toBeVisible();
    expect(screen.queryByText("MY PROFILE")).toBeNull();
  });

  it("shows the name and email of the current user", () => {
    showProfile({ fullName: "Ernur Test", email: "ernur@mail.com" });
    expect(
      screen.getByRole("heading", { name: "Ernur Test" }),
    ).toBeVisible();
    expect(screen.getByText("ernur@mail.com")).toBeVisible();
  });

  it("shows an empty state with a Browse Products link", () => {
    showProfile({ fullName: "New User", email: "new@mail.com" });
    expect(screen.getByText("You have no orders yet")).toBeVisible();
    expect(screen.getByRole("link", { name: "Browse Products" })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("shows only the orders of this user, matching email case-insensitively", () => {
    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([
        order("TS-MINE", "ernur@mail.com", {
          items: [{ name: "Beats Solo 4", quantity: 2 }],
          total: 199800,
          status: "Shipped",
        }),
        order("TS-OTHER", "someone@else.com"),
        order("TS-LEGACY"),
      ]),
    );
    showProfile({ fullName: "Ernur", email: "Ernur@Mail.com" });

    const mine = screen.getByText("TS-MINE").closest("li");
    expect(within(mine).getByText("Beats Solo 4 × 2")).toBeVisible();
    expect(within(mine).getByText("199,800 ₸")).toBeVisible();
    expect(within(mine).getByText("Shipped")).toBeVisible();
    expect(within(mine).getByText(/2026/)).toBeVisible();
    expect(screen.queryByText("TS-OTHER")).toBeNull();
    expect(screen.queryByText("TS-LEGACY")).toBeNull();
    expect(screen.queryByText("TS-1001")).toBeNull();
  });

  it("falls back to the text product of older owned orders", () => {
    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([order("TS-OLD", "a@mail.com")]),
    );
    showProfile({ fullName: "A", email: "a@mail.com" });
    expect(screen.getByText("Legacy Phone")).toBeVisible();
  });

  it("links every order to its tracking page", () => {
    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([order("TS-LINK", "a@mail.com")]),
    );
    showProfile({ fullName: "A", email: "a@mail.com" });
    expect(screen.getByRole("link", { name: "Track order" })).toHaveAttribute(
      "href",
      "/tracking?id=TS-LINK",
    );
  });

  it("does not write demo orders into storage just by opening the page", () => {
    showProfile({ fullName: "A", email: "a@mail.com" });
    expect(localStorage.getItem(ORDERS_KEY)).toBeNull();
  });
});

describe("Profile inside the app", () => {
  function renderApp(path) {
    vi.stubGlobal("scrollTo", vi.fn());
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => products })),
    );
    return render(
      <MemoryRouter initialEntries={[path]} future={router}>
        <App />
      </MemoryRouter>,
    );
  }

  it("redirects /profile to Login when there is no session", async () => {
    renderApp("/profile");
    expect(
      await screen.findByRole("heading", { name: "Login" }),
    ).toBeVisible();
  });

  it("restores a saved session and ignores a broken one", async () => {
    localStorage.setItem(
      "techstore_session",
      JSON.stringify({ fullName: "Saved User", email: "saved@mail.com" }),
    );
    renderApp("/profile");
    expect(
      await screen.findByRole("heading", { name: "Saved User" }),
    ).toBeVisible();
    cleanup();

    localStorage.setItem("techstore_session", JSON.stringify({ fullName: "X" }));
    renderApp("/profile");
    expect(
      await screen.findByRole("heading", { name: "Login" }),
    ).toBeVisible();
  });

  it("logs in without saving the password and opens Profile from the header", async () => {
    const user = userEvent.setup();
    renderApp("/login");
    await user.type(screen.getByLabelText("Email"), "demo@techstore.com");
    await user.type(screen.getByLabelText("Password"), "TechStore123");
    await user.click(
      within(screen.getByRole("main")).getByRole("button", { name: "Login" }),
    );

    const session = JSON.parse(localStorage.getItem("techstore_session"));
    expect(session).toEqual({
      fullName: "Demo User",
      email: "demo@techstore.com",
    });
    expect(localStorage.getItem("techstore_session")).not.toMatch(/password|TechStore123/);

    const header = within(screen.getByRole("banner"));
    await user.click(header.getByRole("button", { name: "Profile" }));
    expect(
      await screen.findByRole("heading", { name: "Demo User" }),
    ).toBeVisible();
  });

  it("clears the session on logout", async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      "techstore_session",
      JSON.stringify({ fullName: "Saved User", email: "saved@mail.com" }),
    );
    renderApp("/");
    const header = within(screen.getByRole("banner"));
    await user.click(header.getByRole("button", { name: "Logout" }));
    expect(JSON.parse(localStorage.getItem("techstore_session"))).toBeNull();
    expect(header.getByRole("button", { name: "Login" })).toBeVisible();
  });
});

describe("Checkout ownership", () => {
  async function checkout(currentUser) {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter future={router}>
        <Store.Provider
          value={{
            favorites: [],
            cartItems: [{ ...products[2], quantity: 2 }],
          }}
        >
          <Cart currentUser={currentUser} onClearCart={vi.fn()} />
        </Store.Provider>
      </MemoryRouter>,
    );
    for (const [name, value] of Object.entries({
      phone: "77712345678",
      address: "Demo street",
      city: "Almaty",
      ...(currentUser ? {} : { fullName: "Guest", email: "guest@mail.com" }),
    })) {
      await user.type(container.querySelector(`[name="${name}"]`), value);
    }
    await user.click(screen.getByRole("button", { name: "Place Order" }));
    return JSON.parse(localStorage.getItem(ORDERS_KEY))[0];
  }

  it("saves the logged-in account as owner, not the form email", async () => {
    const saved = await checkout({ fullName: "Ernur", email: "Ernur@Mail.com" });
    expect(saved.userEmail).toBe("ernur@mail.com");
    expect(saved.items[0]).toMatchObject({ name: products[2].name, quantity: 2 });
  });

  it("saves guest orders without an owner", async () => {
    const saved = await checkout(null);
    expect(saved).not.toHaveProperty("userEmail");
  });
});