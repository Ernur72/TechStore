import { useContext } from "react";
import { Store } from "../store";
export default function ThemeToggle() {
  const { theme, setTheme } = useContext(Store);
  return (
    <button
      className="theme-toggle"
      aria-label="Dark theme"
      aria-pressed={theme === "dark"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? "☀ Light" : "☾ Dark"}
    </button>
  );
}
