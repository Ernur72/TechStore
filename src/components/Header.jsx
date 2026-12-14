import { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Store } from "../store";
import ThemeToggle from "./ThemeToggle";
import "./mobile-navigation.css";

function Header({ currentUser, onNavigate, onLogout }) {
  const { cartCount, favorites } = useContext(Store);
  const menuButtonRef = useRef(null);
  const { pathname } = useLocation();
  const [menuState, setMenuState] = useState({ pathname, open: false });
  const menuOpen = menuState.pathname === pathname && menuState.open;

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuState({ pathname, open: false });
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, pathname]);

  function navigateTo(page) {
    setMenuState({ pathname, open: false });
    onNavigate(page);
  }

  function logout() {
    setMenuState({ pathname, open: false });
    onLogout();
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => navigateTo("home")}>
          <span className="brand-icon">T</span>
          <span>TechStore</span>
        </button>

        <button
          ref={menuButtonRef}
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuState({ pathname, open: !menuOpen })}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>

        <div
          id="site-navigation"
          className={`navigation-content${menuOpen ? " is-open" : ""}`}
        >
          <nav
            className="main-nav"
            aria-label="Main navigation"
            onClick={() => setMenuState({ pathname, open: false })}
          >
            <button onClick={() => navigateTo("home")}>Home</button>
            <button onClick={() => navigateTo("products")}>Products</button>
            <button onClick={() => navigateTo("about")}>About Us</button>
            <button onClick={() => navigateTo("cart")}>
              Cart <span className="cart-badge">{cartCount}</span>
            </button>
            <button onClick={() => navigateTo("tracking")}>Track Order</button>
            <button onClick={() => navigateTo("favorites")}>
              Favorites <span className="cart-badge">{favorites.length}</span>
            </button>
            <ThemeToggle />
          </nav>

          <div
            className="header-actions"
            onClick={() => setMenuState({ pathname, open: false })}
          >
            {currentUser ? (
              <div className="logged-in-area">
                <div className="user-details">
                  <strong>{currentUser.fullName}</strong>
                  <span>{currentUser.email}</span>
                </div>
                <button
                  className="button button-outline header-button"
                  onClick={() => navigateTo("profile")}
                >
                  Profile
                </button>
                <button
                  className="button button-outline header-button"
                  onClick={logout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <button
                  className="button button-outline header-button"
                  onClick={() => navigateTo("login")}
                >
                  Login
                </button>
                <button
                  className="button button-primary header-button"
                  onClick={() => navigateTo("register")}
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
