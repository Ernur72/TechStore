import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import {
  MemoryRouter,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Header from "../src/components/Header";
import { Store } from "../src/store";

afterEach(cleanup);

function NavigationHarness() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <>
      <Header
        currentUser={null}
        onNavigate={(page) => navigate(page === "home" ? "/" : `/${page}`)}
        onLogout={() => {}}
      />
      <button onClick={() => navigate("/about")}>Change route</button>
      <output aria-label="Current route">{pathname}</output>
    </>
  );
}

function renderHeader() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Store.Provider
        value={{ cartCount: 0, favorites: [], theme: "light", setTheme: () => {} }}
      >
        <NavigationHarness />
      </Store.Provider>
    </MemoryRouter>,
  );
}

it("opens the mobile menu and exposes its navigation items", async () => {
  const user = userEvent.setup();
  renderHeader();

  await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

  expect(screen.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Products" })).toBeVisible();
});

it("closes the mobile menu when its button is pressed again", async () => {
  const user = userEvent.setup();
  renderHeader();

  await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
  await user.click(screen.getByRole("button", { name: "Close navigation menu" }));

  expect(screen.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

it("closes on Escape and returns focus to the menu button", async () => {
  const user = userEvent.setup();
  renderHeader();
  const toggle = screen.getByRole("button", { name: "Open navigation menu" });

  await user.click(toggle);
  await user.keyboard("{Escape}");

  expect(toggle).toHaveFocus();
  expect(toggle).toHaveAttribute("aria-expanded", "false");
});

it("uses the router for a menu selection and then closes the menu", async () => {
  const user = userEvent.setup();
  renderHeader();
  await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

  await user.click(screen.getByRole("button", { name: "Products" }));

  expect(screen.getByLabelText("Current route")).toHaveTextContent("/products");
  expect(screen.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

it("closes when the route changes outside the menu", async () => {
  const user = userEvent.setup();
  renderHeader();
  await user.click(screen.getByRole("button", { name: "Open navigation menu" }));

  await user.click(screen.getByRole("button", { name: "Change route" }));

  expect(screen.getByLabelText("Current route")).toHaveTextContent("/about");
  expect(screen.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

it("navigates without triggering a full page unload", async () => {
  const user = userEvent.setup();
  const unload = vi.fn();
  window.addEventListener("beforeunload", unload);
  renderHeader();

  await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
  await user.click(screen.getByRole("button", { name: "About Us" }));

  expect(screen.getByLabelText("Current route")).toHaveTextContent("/about");
  expect(unload).not.toHaveBeenCalled();
  window.removeEventListener("beforeunload", unload);
});
