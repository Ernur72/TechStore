import { it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../src/App";
import CatalogData from "../src/components/CatalogData";
import Loader from "../src/components/Loader";
import items from "../public/api/products.json";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

function renderApp(path) {
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => items })),
  );
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

// ---------- 404 ----------
it("opens the 404 page for an unknown URL", () => {
  renderApp("/no-such-page");
  expect(
    screen.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  expect(screen.getByText("/no-such-page")).toBeVisible();
});

it("links the 404 page back to the home page", async () => {
  const user = userEvent.setup();
  renderApp("/no-such-page");
  const home = screen.getByRole("link", { name: "Back to home page" });
  expect(home).toHaveAttribute("href", "/");
  await user.click(home);
  expect(await screen.findByText("Explore Products")).toBeVisible();
});

it("hides the Go back button when there is no previous page", () => {
  renderApp("/no-such-page");
  expect(screen.queryByRole("button", { name: /go back/i })).toBeNull();
});

// ---------- Loading indicators ----------
it("renders an accessible loader", () => {
  render(<Loader label="Loading data…" />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading data…");
});

it("shows the loader while the request is pending", () => {
  vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  render(
    <MemoryRouter>
      <CatalogData render={() => <p>catalog</p>} />
    </MemoryRouter>,
  );
  expect(screen.getByText("Loading products…")).toBeVisible();
});

it("hides the loader after a successful response", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => items })),
  );
  render(
    <MemoryRouter>
      <CatalogData render={() => <p>catalog ready</p>} />
    </MemoryRouter>,
  );
  expect(await screen.findByText("catalog ready")).toBeVisible();
  expect(screen.queryByText("Loading products…")).toBeNull();
});

it("hides the loader and shows an error after a failed response", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false, status: 500 })),
  );
  render(
    <MemoryRouter>
      <CatalogData render={() => null} />
    </MemoryRouter>,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Catalog unavailable.",
  );
  expect(screen.queryByText("Loading products…")).toBeNull();
});