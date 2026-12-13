import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import useLocalStorage from "../hooks/useLocalStorage";
import { initialOrders, STORAGE_KEY } from "../orders";
import "./OrderTracking.css";
const statuses = ["Processing", "Shipped", "Delivered"];

function formatDate(date) {
  return new Date(date).toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OrderTracking() {
  const [orders, setOrders] = useLocalStorage(STORAGE_KEY, initialOrders);
  const [params] = useSearchParams();
  const [searchId, setSearchId] = useState(params.get("id") || "");
  const filteredOrders = orders.filter((order) =>
    order.id.toLowerCase().includes(searchId.trim().toLowerCase()),
  );

  const updateStatus = (orderId) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== orderId) return order;

        const currentIndex = statuses.indexOf(order.status);

        if (currentIndex >= statuses.length - 1) return order;

        const newStatus = statuses[currentIndex + 1];
        const now = new Date().toISOString();

        return {
          ...order,
          status: newStatus,
          history: [
            ...order.history,
            {
              status: newStatus,
              date: now,
              description:
                newStatus === "Shipped"
                  ? "Your order has been shipped."
                  : "Your order has been delivered successfully.",
            },
          ],
        };
      }),
    );
  };

  return (
    <div className="tracking-page">
      <div className="tracking-header">
        <h1>Order Tracking</h1>
        <p>Demo tracking · Advance the status manually to simulate delivery.</p>
      </div>

      <div className="tracking-search">
        <input
          type="text"
          aria-label="Order ID"
          placeholder="Enter Order ID (e.g. TS-1001)"
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
        />
        <button onClick={() => setSearchId(searchId.trim())}>
          Search Order
        </button>
      </div>

      <div className="tracking-results">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => {
            const currentIndex = statuses.indexOf(order.status);

            return (
              <div className="order-card" key={order.id}>
                <div className="order-top">
                  <div>
                    <span className="order-label">Order ID</span>
                    <h2>{order.id}</h2>
                  </div>

                  <span
                    className={`order-status ${order.status.toLowerCase()}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="order-details">
                  <div>
                    <span>Product</span>
                    <strong>{order.product}</strong>
                  </div>

                  <div>
                    <span>Quantity</span>
                    <strong>{order.quantity}</strong>
                  </div>

                  <div>
                    <span>Total Price</span>
                    <strong>{order.total.toLocaleString("en-US")} ₸</strong>
                  </div>

                  <div>
                    <span>Order Date</span>
                    <strong>{formatDate(order.date)}</strong>
                  </div>
                </div>

                <div className="timeline-section">
                  <h3>Delivery Progress</h3>

                  <div className="order-timeline">
                    {statuses.map((status, index) => (
                      <div
                        className={`timeline-step ${
                          index < currentIndex
                            ? "completed"
                            : index === currentIndex
                              ? "current"
                              : ""
                        }`}
                        key={status}
                      >
                        <div className="timeline-circle">
                          {index < currentIndex ? "✓" : index + 1}
                        </div>

                        <span>{status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="history-section">
                  <h3>Status History</h3>

                  <div className="history-list">
                    {order.history.map((item, index) => (
                      <div className="history-item" key={index}>
                        <div className="history-dot"></div>

                        <div>
                          <strong>{item.status}</strong>
                          <p>{item.description}</p>
                          <small>{formatDate(item.date)}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  className="update-status-btn"
                  onClick={() => updateStatus(order.id)}
                  disabled={order.status === "Delivered"}
                >
                  {order.status === "Delivered"
                    ? "Order Delivered"
                    : "Update Order Status"}
                </button>
              </div>
            );
          })
        ) : (
          <div className="no-orders">
            <h3>No orders found</h3>
            <p>Please check your Order ID and try again.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTracking;
