function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <button className="footer-brand" onClick={() => onNavigate("home")}>
            TechStore
          </button>
          <p>Your destination for everyday technology.</p>
        </div>

        <div className="footer-links">
          <button onClick={() => onNavigate("home")}>Home</button>
          <button onClick={() => onNavigate("cart")}>Shopping Cart</button>
          <button onClick={() => onNavigate("login")}>Login</button>
        </div>

        <p className="copyright">
          © {new Date().getFullYear()} TechStore. Educational demo project.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
