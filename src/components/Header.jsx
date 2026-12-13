import { useContext } from "react";
import { Store } from "../store";
import ThemeToggle from "./ThemeToggle";

function Header({ currentUser, onNavigate, onLogout }) {
  const { cartCount, favorites } = useContext(Store);
  function goToSection(sectionId) {
    onNavigate("home");

    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => onNavigate("home")}>
          <span className="brand-icon">T</span>
          <span>TechStore</span>
        </button>

        <nav className="main-nav">
          <button onClick={() => onNavigate("home")}>Home</button>

          <button onClick={() => onNavigate("products")}>Products</button>

          <button onClick={() => goToSection("about")}>About Us</button>

          <button onClick={() => onNavigate("cart")}>
            Cart <span className="cart-badge">{cartCount}</span>
          </button>

          <button onClick={() => onNavigate("tracking")}>Track Order</button>
          <button onClick={() => onNavigate("favorites")}>
            Favorites <span className="cart-badge">{favorites.length}</span>
          </button>
          <ThemeToggle />
        </nav>

        <div className="header-actions">
          {currentUser ? (
            <div className="logged-in-area">
              <div className="user-details">
                <strong>{currentUser.fullName}</strong>
                <span>{currentUser.email}</span>
              </div>

              <button
                className="button button-outline header-button"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <button
                className="button button-outline header-button"
                onClick={() => onNavigate("login")}
              >
                Login
              </button>

              <button
                className="button button-primary header-button"
                onClick={() => onNavigate("register")}
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
