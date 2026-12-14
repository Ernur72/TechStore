import { useMemo } from "react";
import { Link, Navigate } from "react-router-dom";
import { loadOrders } from "../orders";
import { ordersForUser } from "../store";
import "../profile.css";

const formatDate = (date) =>
  new Date(date).toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

// New orders keep a structured `items` list; old ones only have a text `product`.
function productLines(order) {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items.map((item) => `${item.name} × ${item.quantity}`);
  }
  return order.product ? [String(order.product)] : [];
}

function Profile({ currentUser }) {
  const email = currentUser?.email;

  // Read once when the page opens (or when the account changes).
  const orders = useMemo(() => {
    const own = ordersForUser(loadOrders(), email);
    return [...own].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [email]);

  // Not logged in -> Login. This is a UI guard only (demo auth, no server).
  if (!currentUser) return <Navigate to="/login" replace />;

  return (
    <section className="profile-page" aria-labelledby="profile-title">
      <header className="profile-card">
        <span className="profile-avatar" aria-hidden="true">
          {(currentUser.fullName || email).trim().charAt(0).toUpperCase()}
        </span>
        <div className="profile-identity">
          <p className="profile-eyebrow">MY PROFILE</p>
          <h1 id="profile-title">{currentUser.fullName}</h1>
          <p className="profile-email">{email}</p>
        </div>
        <p className="profile-demo-note">
          Demo account stored in this browser only. Not a secure login.
        </p>
      </header>

      <section className="profile-orders" aria-labelledby="orders-title">
        <div className="profile-orders-heading">
          <h2 id="orders-title">Order History</h2>
          <span>{orders.length} order(s)</span>
        </div>

        {orders.length === 0 ? (
          <div className="profile-empty">
            <h3>You have no orders yet</h3>
            <p>Orders you place while logged in will appear here.</p>
            <Link className="button button-primary" to="/products">
              Browse Products
            </Link>
          </div>
        ) : (
          <ul className="profile-order-list">
            {orders.map((order) => (
              <li className="profile-order" key={order.id}>
                <div className="profile-order-top">
                  <div>
                    <span className="profile-label">Order ID</span>
                    <strong className="profile-order-id">{order.id}</strong>
                  </div>
                  <span
                    className={`profile-status profile-status-${String(
                      order.status,
                    ).toLowerCase()}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="profile-order-body">
                  <div className="profile-products">
                    <span className="profile-label">Products</span>
                    <ul>
                      {productLines(order).map((line, index) => (
                        <li key={index}>{line}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="profile-label">Order date</span>
                    <strong>{formatDate(order.date)}</strong>
                  </div>
                  <div>
                    <span className="profile-label">Total price</span>
                    <strong>
                      {Number(order.total).toLocaleString("en-US")} ₸
                    </strong>
                  </div>
                </div>

                <Link
                  className="button button-outline profile-track"
                  to={`/tracking?id=${encodeURIComponent(order.id)}`}
                >
                  Track order
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

export default Profile;