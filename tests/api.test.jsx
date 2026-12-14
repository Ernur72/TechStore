import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import CatalogData from "../src/components/CatalogData";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("requests the existing catalog path and returns the parsed products", async () => {
  const products = [{ id: 1, name: "Demo Phone" }];
  const onLoaded = vi.fn();
  const fetchMock = vi.fn(async () => ({
    ok: true,
    json: async () => products,
  }));
  vi.stubGlobal("fetch", fetchMock);

  render(
    <CatalogData
      onLoaded={onLoaded}
      render={(items) => <p>{items[0].name}</p>}
    />,
  );

  expect(await screen.findByText("Demo Phone")).toBeVisible();
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(fetchMock.mock.calls[0][0]).toBe("/api/products.json");
  expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  expect(onLoaded).toHaveBeenCalledWith(products);
});

it("shows the retry state when the network request rejects", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));

  render(<CatalogData render={() => <p>catalog ready</p>} />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Catalog unavailable.",
  );
  expect(screen.getByRole("button", { name: "Retry" })).toBeEnabled();
});

it("rejects a successful HTTP response with an unexpected payload shape", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({ products: [] }) })),
  );

  render(<CatalogData render={() => <p>catalog ready</p>} />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Catalog unavailable.",
  );
  expect(screen.queryByText("catalog ready")).toBeNull();
});

it("offers a retry after a JSON parse failure and renders the next success", async () => {
  const products = [{ id: 2, name: "Demo Laptop" }];
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => {
        throw new SyntaxError("bad JSON");
      },
    })
    .mockResolvedValueOnce({ ok: true, json: async () => products });
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();

  render(<CatalogData render={(items) => <p>{items[0].name}</p>} />);

  expect(await screen.findByRole("alert")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Retry" }));

  expect(await screen.findByText("Demo Laptop")).toBeVisible();
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    "/api/products.json",
    "/api/products.json",
  ]);
});
