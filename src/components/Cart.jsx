import { promoDiscount } from "../pricing";
import { Store, createOrder, priceAt } from "../store";
import { Link } from "react-router-dom";
import { initialOrders, STORAGE_KEY } from "../orders";
import { useState, useContext, useEffect } from "react";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  paymentMethod: "cash",
  cardHolder: "",
  cardNumber: "",
  expiryDate: "",
  cvv: "",
  comment: "",
};

function getPrice(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "KZT",
    maximumFractionDigits: 0,
  }).format(value);
}

function getProductName(item) {
  return item.name || item.title || "Товар";
}

function Cart({
  currentUser,
  onIncrease,
  onDecrease,
  onRemove,
  onClearCart,
  onContinueShopping,
}) {
  const { cartItems: rawItems } = useContext(Store);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const cartItems = rawItems.map((item) => ({
    ...item,
    price: priceAt(item, now),
  }));
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    fullName: currentUser?.fullName || "",
    email: currentUser?.email || "",
  }));

  const [touched, setTouched] = useState({});
  const errors = validateForm();
  const [cartError, setCartError] = useState("");
  const [success, setSuccess] = useState(false);
  const [order, setOrder] = useState(null);

  const [promo, setPromo] = useState("");
  const subtotal = cartItems.reduce((sum, item) => {
    const quantity = Number(item.quantity) || 1;
    return sum + getPrice(item.price) * quantity;
  }, 0);

  const discount = promoDiscount(subtotal, promo);
  const cartTotal = subtotal - discount;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));

    setTouched((prev) => ({ ...prev, [name]: true }));
    setSuccess(false);
    setOrder(null);
  }

  function validateForm() {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    const phoneDigits = form.phone.replace(/\D/g, "");
    if (!form.phone.trim()) {
      nextErrors.phone = "Please enter your phone number.";
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      nextErrors.phone = "Phone number must contain 10–15 digits.";
    }

    if (!form.address.trim()) {
      nextErrors.address = "Please enter your delivery address.";
    }

    if (!form.city.trim()) {
      nextErrors.city = "Please enter your city.";
    }

    if (form.paymentMethod === "card") {
      if (!form.cardHolder.trim()) {
        nextErrors.cardHolder = "Please enter the cardholder name.";
      }

      const cardDigits = form.cardNumber.replace(/\D/g, "");
      if (!form.cardNumber.trim()) {
        nextErrors.cardNumber = "Please enter your card number.";
      } else if (cardDigits.length < 13 || cardDigits.length > 19) {
        nextErrors.cardNumber = "Card number must contain 13–19 digits.";
      }

      if (!form.expiryDate.trim()) {
        nextErrors.expiryDate = "Please enter the expiry date.";
      } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiryDate.trim())) {
        nextErrors.expiryDate = "Use MM/YY format.";
      }

      const cvvDigits = form.cvv.replace(/\D/g, "");
      if (!form.cvv.trim()) {
        nextErrors.cvv = "Please enter the CVV.";
      } else if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        nextErrors.cvv = "CVV must contain 3 or 4 digits.";
      }
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const submittedAt = new Date().getTime();
    if (rawItems.some(item => priceAt(item, submittedAt) !== priceAt(item, now))) {
      setNow(submittedAt);
      setCartError("A sale ended. Review the updated total and submit again.");
      return;
    }
    const nextErrors = validateForm();

    setCartError("");
    setSuccess(false);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (cartItems.length === 0) {
      setCartError("Your cart is empty. Add products before placing an order.");
      return;
    }

    // Save a copy before clearing the shopping cart.
    const orderItems = cartItems.map((item) => {
      const quantity = Number(item.quantity) || 1;
      const unitPrice = getPrice(item.price);

      return {
        id: item.id,
        name: getProductName(item),
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
      };
    });

    // The owner is the logged-in account, not the (editable) form email.
    const record = createOrder(orderItems, cartTotal, currentUser?.email);
    try {
      const previous =
        JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? initialOrders;
      localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...previous]));
    } catch {
      setCartError("Cannot save the order. Check browser storage.");
      return;
    }
    setOrder({
      discount,
      id: record.id,
      customer: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        comment: form.comment,
      },
      items: orderItems,
      total: cartTotal,
      paymentMethod: form.paymentMethod,
    });

    setPromo("");
    setSuccess(true);
    setForm({ ...emptyForm });
    setTouched({});
    setCartError("");

    if (onClearCart) {
      onClearCart();
    }
  }

  function handleReset() {
    setForm({ ...emptyForm });
    setTouched({});
    setCartError("");
    setSuccess(false);
    setOrder(null);
  }

  function handleClearCart() {
    if (!window.confirm("Clear the entire cart?")) return;
    setPromo("");
    if (onClearCart) {
      onClearCart();
    }

    setCartError("");
    setSuccess(false);
    setOrder(null);
  }

  return (
    <section className="checkout-page">
      <div className="checkout-heading">
        <p className="checkout-eyebrow">TECHSTORE CHECKOUT</p>
        <h1>Shopping Cart &amp; Checkout</h1>
        <p>Demo checkout. Use fictional data only. No payment is taken.</p>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main-column">
          <section className="checkout-panel">
            <div className="checkout-panel-heading">
              <h2>Your Cart</h2>
              <span>{cartItems.length} product(s)</span>
            </div>

            {cartItems.length > 0 ? (
              <div className="checkout-cart-list">
                {cartItems.map((item) => {
                  const quantity = Number(item.quantity) || 1;
                  const price = getPrice(item.price);

                  return (
                    <article className="checkout-cart-item" key={item.id}>
                      <div className="checkout-cart-product">
                        <h3>{getProductName(item)}</h3>
                        <p>{formatPrice(price)} each</p>
                      </div>

                      <div className="checkout-cart-actions">
                        <div className="checkout-quantity">
                          <button
                            type="button"
                            onClick={() => onDecrease && onDecrease(item.id)}
                            aria-label={`Decrease ${getProductName(item)} quantity`}
                            disabled={quantity <= 1}
                          >
                            −
                          </button>
                          <span>{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onIncrease && onIncrease(item.id)}
                            aria-label={`Increase ${getProductName(item)} quantity`}
                          >
                            +
                          </button>
                        </div>

                        <strong>{formatPrice(price * quantity)}</strong>

                        <button
                          className="checkout-remove-button"
                          type="button"
                          onClick={() => {
                            if (!window.confirm("Remove " + getProductName(item) + "?")) return;
                            if (cartItems.length === 1) setPromo("");
                            onRemove?.(item.id);
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="checkout-empty-cart">
                Your shopping cart is empty.
              </p>
            )}

            {cartError && (
              <p className="checkout-error checkout-cart-error">{cartError}</p>
            )}

            <div className="checkout-cart-footer">
              <div>
                <span>Total:</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>

              <div className="checkout-button-row">
                <button
                  className="checkout-secondary-button"
                  type="button"
                  onClick={handleClearCart}
                  disabled={cartItems.length === 0}
                >
                  Clear Cart
                </button>

                {onContinueShopping && (
                  <button
                    className="checkout-text-button"
                    type="button"
                    onClick={onContinueShopping}
                  >
                    Continue Shopping
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="checkout-panel">
            <div className="checkout-panel-heading">
              <h2>Customer &amp; Delivery Information</h2>
            </div>

            <form
              onBlur={(e) => {
                const name = e.target.name;
                if (name) setTouched((prev) => ({ ...prev, [name]: true }));
              }}
              className="checkout-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="checkout-fields-grid">
                <div className="checkout-field checkout-field-full">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                  />
                  {touched.fullName && errors.fullName && (
                    <span className="checkout-error">{errors.fullName}</span>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="email">Email *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                  />
                  {touched.email && errors.email && (
                    <span className="checkout-error">{errors.email}</span>
                  )}
                </div>

                <div className="checkout-field">
                  <label htmlFor="phone">Phone *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+7 777 123 45 67"
                  />
                  {touched.phone && errors.phone && (
                    <span className="checkout-error">{errors.phone}</span>
                  )}
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="address">Delivery Address *</label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Street, building, apartment"
                  />
                  {touched.address && errors.address && (
                    <span className="checkout-error">{errors.address}</span>
                  )}
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="city">City *</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                  />
                  {touched.city && errors.city && (
                    <span className="checkout-error">{errors.city}</span>
                  )}
                </div>
              </div>

              <div className="checkout-payment-section">
                <h3>Payment Method</h3>

                <div className="checkout-payment-options">
                  <label className="checkout-payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={form.paymentMethod === "card"}
                      onChange={handleChange}
                    />
                    <span>Bank card</span>
                  </label>

                  <label className="checkout-payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={form.paymentMethod === "cash"}
                      onChange={handleChange}
                    />
                    <span>Cash on delivery</span>
                  </label>
                </div>
              </div>

              {form.paymentMethod === "card" && (
                <div className="checkout-card-fields">
                  <h3>Bank Card Details</h3>

                  <div className="checkout-fields-grid">
                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="cardHolder">Cardholder Name *</label>
                      <input
                        id="cardHolder"
                        name="cardHolder"
                        type="text"
                        value={form.cardHolder}
                        onChange={handleChange}
                        placeholder="Name as shown on card"
                      />
                      {touched.cardHolder && errors.cardHolder && (
                        <span className="checkout-error">
                          {errors.cardHolder}
                        </span>
                      )}
                    </div>

                    <div className="checkout-field checkout-field-full">
                      <label htmlFor="cardNumber">Card Number *</label>
                      <input
                        id="cardNumber"
                        name="cardNumber"
                        type="text"
                        inputMode="numeric"
                        maxLength="23"
                        value={form.cardNumber}
                        onChange={handleChange}
                        placeholder="1234 5678 9012 3456"
                      />
                      {touched.cardNumber && errors.cardNumber && (
                        <span className="checkout-error">
                          {errors.cardNumber}
                        </span>
                      )}
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="expiryDate">Expiry Date *</label>
                      <input
                        id="expiryDate"
                        name="expiryDate"
                        type="text"
                        maxLength="5"
                        value={form.expiryDate}
                        onChange={handleChange}
                        placeholder="MM/YY"
                      />
                      {touched.expiryDate && errors.expiryDate && (
                        <span className="checkout-error">
                          {errors.expiryDate}
                        </span>
                      )}
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="cvv">CVV *</label>
                      <input
                        id="cvv"
                        name="cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength="4"
                        value={form.cvv}
                        onChange={handleChange}
                        placeholder="123"
                      />
                      {touched.cvv && errors.cvv && (
                        <span className="checkout-error">{errors.cvv}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="checkout-field checkout-comment-field">
                <label htmlFor="comment">Order Comment</label>
                <textarea
                  id="comment"
                  name="comment"
                  rows="3"
                  value={form.comment}
                  onChange={handleChange}
                  placeholder="Additional delivery instructions (optional)"
                />
              </div>

              <div className="checkout-form-buttons">
                <button
                  className="checkout-primary-button"
                  type="submit"
                  disabled={!cartItems.length || Object.keys(errors).length > 0}
                >
                  Place Order
                </button>

                <button
                  className="checkout-secondary-button"
                  type="button"
                  onClick={handleReset}
                >
                  Reset Form
                </button>
              </div>
            </form>
          </section>
        </div>

        <aside className="checkout-side-column">
          <section className="checkout-panel checkout-help-panel">
            <h2>Order Summary</h2>
            <p>Review your cart total before placing the order.</p>
            <div className="checkout-summary-line">
              <span>Products</span>
              <strong>
                {cartItems.reduce(
                  (sum, item) => sum + (Number(item.quantity) || 1),
                  0,
                )}
              </strong>
            </div>
            <div className="checkout-summary-line">
              <span>Subtotal</span><strong>{formatPrice(subtotal)}</strong>
            </div>
            <label className="promo-field">Promo code
              <input disabled={!cartItems.length} value={promo} placeholder="TECH10"
                onChange={e => setPromo(e.target.value)} />
            </label>
            <p role="status">{discount ? "10% off · −" + formatPrice(discount)
              : promo.trim() ? "Invalid code. No discount applied." : "Try TECH10 for 10% off."}</p>
            <div className="checkout-summary-line checkout-summary-total">
              <span>Total</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </div>
          </section>
        </aside>
      </div>

      {success && (
        <p className="checkout-success" role="status">
          Order successfully placed!{" "}
          <Link to={"/tracking?id=" + order.id}>Track {order.id}</Link>
        </p>
      )}

      {order && (
        <section className="checkout-panel checkout-order-result">
          <p className="checkout-eyebrow">ORDER CONFIRMATION</p>
          <h2>Your Order</h2>

          <div className="checkout-order-customer">
            <p>
              <strong>Full name:</strong> {order.customer.fullName}
            </p>
            <p>
              <strong>Email:</strong> {order.customer.email}
            </p>
            <p>
              <strong>Phone:</strong> {order.customer.phone}
            </p>
            <p>
              <strong>Delivery address:</strong> {order.customer.address},{" "}
              {order.customer.city}
            </p>
            <p>
              <strong>Payment method:</strong>{" "}
              {order.paymentMethod === "card"
                ? "Bank card"
                : "Cash on delivery"}
            </p>
            {order.customer.comment.trim() && (
              <p>
                <strong>Comment:</strong> {order.customer.comment}
              </p>
            )}
          </div>

          <h3>Selected Products</h3>
          <div className="checkout-order-products">
            {order.items.map((item, index) => (
              <div
                className="checkout-order-product"
                key={`${item.id}-${index}`}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>{formatPrice(item.lineTotal)}</strong>
              </div>
            ))}
          </div>

          {order.discount > 0 && <p>TECH10 · Saved {formatPrice(order.discount)}</p>}
          <div className="checkout-order-total">
            <span>Total order amount</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        </section>
      )}
    </section>
  );
}

export default Cart;
