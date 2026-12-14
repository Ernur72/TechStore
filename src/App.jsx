import { useEffect, useLayoutEffect, useState } from "react";
import "./App.css";
import "./midterm-styles.css";
import "./checkout-styles.css";

import { lazy, Suspense, useContext } from "react";
import {
  Route,
  Routes,
  useNavigate,
  useParams,
  Link,
  useLocation,
} from "react-router-dom";
import { Store, toggleId, isValidSession } from "./store";
import useLocalStorage from "./hooks/useLocalStorage";
import CatalogData from "./components/CatalogData";
import ProductCard from "./components/ProductCard";
import "./finish.css";
import "./dark-theme.css";
const Cart = lazy(() => import("./components/Cart"));
const OrderTracking = lazy(() => import("./components/OrderTracking"));

import Header from "./components/Header";
import Hero from "./components/Hero";
import Products from "./components/Products";
import About from "./components/About";
import Footer from "./components/Footer";
import NotFound from "./components/NotFound";
import Loader from "./components/Loader";

import Login from "./components/Login";
import Register from "./components/Register";
import Profile from "./components/Profile";

const defaultUsers = [
  {
    fullName: "Demo User",
    email: "demo@techstore.com",
    password: "TechStore123",
  },
];

// Данные товаров со скидками
const startTime =
  Number(localStorage.getItem("techstore_sale_start")) || Date.now();
localStorage.setItem("techstore_sale_start", String(startTime));

const saleProducts = [
  {
    id: "sale1",
    name: "Beats Studio Pro",
    image: "/images/Beats%20Studio%20Pro.jpg",
    oldPrice: 179990,
    salePrice: 161990,
    discount: 10,
    saleEndsAt: startTime + 2 * 86400000,
  },
  {
    id: "sale2",
    name: "Xiaomi Watch 2 Pro",
    image: "/images/Xiaomi%20Watch%202%20Pro.png",
    oldPrice: 129990,
    salePrice: 110490,
    discount: 15,
    saleEndsAt: startTime + 3 * 86400000,
  },
  {
    id: "sale3",
    name: "ACER Nitro 5",
    image: "/images/ACER%20Nitro%205.webp",
    oldPrice: 625990,
    salePrice: 500790,
    discount: 20,
    saleEndsAt: startTime + 4 * 86400000,
  },
  {
    id: "sale4",
    name: 'HUAWEI MatePad 11.5"S',
    image: "/images/tablet.jpg",
    oldPrice: 307990,
    salePrice: 277190,
    discount: 10,
    saleEndsAt: startTime + 86400000,
  },
  {
    id: "sale5",
    name: "Laptop HUAWEI MateBook X Pro",
    image: "/images/HUAWEI%20MateBook%20X%20Pro.jpg",
    oldPrice: 1179900,
    salePrice: 1002900,
    discount: 15,
    saleEndsAt: startTime + 6 * 86400000,
  },
  {
    id: "sale6",
    name: "Apple iPhone 18 Pro Max",
    image:
      "/images/%D0%B0%D0%B9%D1%84%D0%BE%D0%BD%2018%20%D0%BF%D1%80%D0%BE%20%D0%BC%D0%B0%D0%BA%D1%81.webp",
    oldPrice: 959990,
    salePrice: 719990,
    discount: 25,
    saleEndsAt: startTime + 5 * 86400000,
  },
];

// Одна карточка товара с таймером
function SaleCard({ product, onAddToCart, now }) {
  const timeLeft = Math.max(0, product.saleEndsAt - now);
  const totalSeconds = Math.ceil(timeLeft / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const saleActive = timeLeft > 0;

  const formatPrice = (price) =>
    new Intl.NumberFormat("ru-KZ").format(price) + " ₸";

  return (
    <div className="sale-card">
      <div className="sale-image-box">
        <img src={product.image} alt={product.name} />

        {saleActive && (
          <span className="sale-discount">-{product.discount}%</span>
        )}
      </div>

      <div className="sale-info">
        <h3>{product.name}</h3>

        {saleActive ? (
          <div className="sale-prices">
            <span className="old-price">{formatPrice(product.oldPrice)}</span>

            <strong className="new-price">
              {formatPrice(product.salePrice)}
            </strong>
          </div>
        ) : (
          <div className="sale-prices">
            <strong className="new-price">
              {formatPrice(product.oldPrice)}
            </strong>
          </div>
        )}

        <div className="timer-box">
          {saleActive ? (
            <>
              <p>До окончания скидки:</p>

              <div className="timer">
                <span>{String(days).padStart(2, "0")} дн.</span>:
                <span>{String(hours).padStart(2, "0")} ч.</span>:
                <span>{String(minutes).padStart(2, "0")} мин.</span>:
                <span>{String(seconds).padStart(2, "0")} сек.</span>
              </div>
            </>
          ) : (
            <strong className="expired">Sale Expired</strong>
          )}
        </div>

        <button
          className="sale-button"
          onClick={() =>
            onAddToCart({
              ...product,
              price: saleActive ? product.salePrice : product.oldPrice,
            })
          }
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}

// Страница распродажи
function SaleProducts({ onAddToCart, now }) {
  const [sortBy, setSortBy] = useState("default");

  const sortedProducts = saleProducts
    .map((p) =>
      p.saleEndsAt <= now ? { ...p, salePrice: p.oldPrice, discount: 0 } : p,
    )
    .sort((a, b) => {
      if (sortBy === "cheap") {
        return a.salePrice - b.salePrice;
      }

      if (sortBy === "expensive") {
        return b.salePrice - a.salePrice;
      }

      if (sortBy === "discount") {
        return b.discount - a.discount;
      }

      return 0;
    });

  return (
    <section className="sale-section">
      <style>{`
        .sale-section {
          max-width: 1200px;
          width: calc(100% - 32px);
          margin: 40px auto;
          color: #172033;
        }

        .sale-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .sale-heading h2 {
          font-size: 32px;
          margin-bottom: 8px;
        }

        .sale-heading p {
          color: #667085;
        }

        .sale-sort select {
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 8px;
        }

        .sale-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }

        .sale-card {
          overflow: hidden;
          border: 1px solid #eee;
          border-radius: 15px;
          background: white;
          box-shadow: 0 5px 18px rgba(0,0,0,0.07);
        }

        .sale-image-box {
          height: 190px;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f4f5fa;
          padding: 15px;
        }

        .sale-image-box img {
          width: 100%;
          height: 160px;
          object-fit: contain;
        }

        .sale-discount {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 7px 12px;
          border-radius: 20px;
          background: #e5484d;
          color: white;
          font-weight: bold;
        }

        .sale-info {
          padding: 18px;
        }

        .sale-info h3 {
          min-height: 45px;
          font-size: 19px;
        }

        .sale-prices {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 15px 0;
        }

        .old-price {
          color: #999;
          text-decoration: line-through;
        }

        .new-price {
          color: #e04444;
          font-size: 23px;
        }

        .timer-box {
          padding: 12px;
          border-radius: 10px;
          background: #fff0ed;
        }

        .timer-box p {
          margin-bottom: 8px;
          color: #8d4141;
          font-size: 13px;
        }

        .timer {
          display: flex;
          justify-content: space-between;
          gap: 4px;
          color: #b42318;
          font-weight: bold;
          font-size: 14px;
        }

        .expired {
          color: #b42318;
          font-size: 20px;
        }

        .sale-button {
          width: 100%;
          padding: 13px;
          margin-top: 15px;
          border: none;
          border-radius: 9px;
          background: #202b55;
          color: white;
          font-weight: bold;
          cursor: pointer;
        }

        .sale-button:hover {
          background: #34447f;
        }

        @media (max-width: 900px) {
          .sale-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 600px) {
          .sale-grid {
            grid-template-columns: 1fr;
          }

          .sale-heading {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>

      <div className="sale-heading">
        <div>
          <h2>🔥 Горячие скидки</h2>
          <p>Активных скидок: {sortedProducts.filter(p => p.saleEndsAt > now).length} из {sortedProducts.length}</p>
        </div>

        <label className="sale-sort">
          Сортировка:
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="default">По умолчанию</option>
            <option value="cheap">Сначала дешевле</option>
            <option value="expensive">Сначала дороже</option>
            <option value="discount">По размеру скидки</option>
          </select>
        </label>
      </div>

      <div className="sale-grid">
        {sortedProducts.map((product) => (
          <SaleCard
            now={now}
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}

function ProductPage({ products, onAddToCart, onBuyNow }) {
  const { id } = useParams();
  const item = products.find((p) => String(p.id) === id);
  if (!item) return <NotFound />;
  return (
    <section className="detail">
      <ProductCard
        product={item}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
      />
      <div>
        <h1>{item.name}</h1>
        <p>{item.fullDescription}</p>
        <p>{item.additionalInfo}</p>
        <Link to="/products">Back to catalog</Link>
      </div>
    </section>
  );
}


function Favorites({ products, ...actions }) {
  const { favorites, clearFavorites } = useContext(Store);
  const selected = products.filter((p) => favorites.includes(p.id));
  return (
    <section className="products-section">
      <h1>Favorites</h1>
      {favorites.length > 0 && (
        <button className="button button-outline" onClick={() => {
          if (window.confirm("Clear all favorites?")) clearFavorites();
        }}>Clear favorites</button>
      )}
      {selected.length ? (
        <div className="products">
          {selected.map((p) => (
            <ProductCard key={p.id} product={p} {...actions} />
          ))}
        </div>
      ) : (
        <p>
          No favorites yet. <Link to="/products">Browse products</Link>
        </p>
      )}
    </section>
  );
}

function SaleArea({ onAddToCart }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const last = Math.max(...saleProducts.map((p) => p.saleEndsAt));
    if (Date.now() >= last) return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= last) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return <SaleProducts onAddToCart={onAddToCart} now={now} />;
}

function App() {
  const [cartItems, setCartItems] = useLocalStorage("techstore_cart", []);
  const [favorites, setFavorites] = useLocalStorage("techstore_favorites", []);
  const [theme, setTheme] = useLocalStorage("techstore_theme_v2", "light");
  const [users, setUsers] = useState(defaultUsers);
  // Demo session: only { fullName, email } is stored, never the password.
  const [storedUser, setCurrentUser] = useLocalStorage(
    "techstore_session",
    null,
  );
  const currentUser = isValidSession(storedUser) ? storedUser : null;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  function handleNavigate(page) {
    const target = page === "home" ? "/" : "/" + page;
    if (target === pathname) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    navigate(target);
  }
  function toggleFavorite(id) {
    setFavorites((ids) => toggleId(ids, id));
  }
  function handleAddToCart(product) {
    setCartItems((previousItems) => {
      const existingItem = previousItems.find((item) => item.id === product.id);

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...previousItems, { ...product, quantity: 1 }];
    });
  }

  function handleBuyNow(product) {
    handleAddToCart(product);
    handleNavigate("cart");
  }

  function handleIncrease(id) {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  }

  function handleDecrease(id) {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item,
      ),
    );
  }

  function handleRemove(id) {
    setCartItems((items) => items.filter((item) => item.id !== id));
  }

  function handleClearCart() {
    setCartItems([]);
  }

  function handleRegister(newUser) {
    const email = newUser.email.trim().toLowerCase();

    const exists = users.some((user) => user.email.toLowerCase() === email);

    if (exists) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    setUsers((previousUsers) => [...previousUsers, { ...newUser, email }]);

    return { success: true };
  }

  function handleLogin(email, password) {
    const foundUser = users.find(
      (user) =>
        user.email.toLowerCase() === email.trim().toLowerCase() &&
        user.password === password,
    );

    if (!foundUser) {
      return {
        success: false,
        message: "Incorrect email or password.",
      };
    }

    setCurrentUser({
      fullName: foundUser.fullName,
      email: foundUser.email,
    });

    handleNavigate("home");

    return { success: true };
  }

  function handleLogout() {
    setCurrentUser(null);
    handleNavigate("home");
  }

  const cartCount = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0,
  );

  const actions = { onAddToCart: handleAddToCart, onBuyNow: handleBuyNow };
  const [catalogItems, setCatalogItems] = useState(null);
  const catalogProps = { items: catalogItems, onLoaded: setCatalogItems };
  const catalog = (
    <CatalogData {...catalogProps}
      render={(products) => <Products products={products} {...actions} />}
    />
  );
  return (
    <Store.Provider
      value={{
        favorites,
        toggleFavorite,
        clearFavorites: () => setFavorites([]),
        theme,
        setTheme,
        cartItems,
        cartCount,
      }}
    >
      <div className="app">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header
          currentUser={currentUser}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
        <main id="main" tabIndex={-1}>
          <Suspense
            fallback={
              <div className="notice loader-wrap">
                <Loader label="Loading…" />
              </div>
            }
          >
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <Hero />
                    {catalog}
                    <SaleArea onAddToCart={handleAddToCart} />
                    <About />
                  </>
                }
              />
              <Route path="/about" element={<About />} />
              <Route path="/products" element={catalog} />
              <Route
                path="/products/:id"
                element={
                  <CatalogData {...catalogProps}
                    render={(products) => (
                      <ProductPage products={products} {...actions} />
                    )}
                  />
                }
              />
              <Route
                path="/favorites"
                element={
                  <CatalogData {...catalogProps}
                    render={(products) => (
                      <Favorites products={products} {...actions} />
                    )}
                  />
                }
              />
              <Route path="/tracking" element={<OrderTracking />} />
              <Route
                path="/cart"
                element={
                  <Cart
                    currentUser={currentUser}
                    onIncrease={handleIncrease}
                    onDecrease={handleDecrease}
                    onRemove={handleRemove}
                    onClearCart={handleClearCart}
                    onContinueShopping={() => handleNavigate("products")}
                  />
                }
              />
              <Route
                path="/login"
                element={
                  <Login
                    onLogin={handleLogin}
                    onNavigate={handleNavigate}
                    notice="Demo only. Use fictional data."
                  />
                }
              />
              <Route
                path="/register"
                element={
                  <Register
                    onRegister={handleRegister}
                    onNavigate={handleNavigate}
                  />
                }
              />
              <Route
                path="/profile"
                element={<Profile currentUser={currentUser} />}
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    </Store.Provider>
  );
}
export default App;
