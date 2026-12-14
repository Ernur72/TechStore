import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import useLocalStorage from "../hooks/useLocalStorage";
import { initialOrders, STORAGE_KEY } from "../orders";
import "./OrderTracking.css";

const statuses = ["Processing", "Shipped", "Delivered"];

function formatDate(date) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function productLines(order) {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items.map((item) =>
      item && typeof item === "object"
        ? `${item.name || "Unnamed product"} × ${item.quantity ?? 0}`
        : "Product information unavailable",
    );
  }

  return order.product
    ? [String(order.product)]
    : ["Product information unavailable"];
}

function OrderTracking() {
  const [storedOrders, setOrders] = useLocalStorage(STORAGE_KEY, initialOrders);
  const orderRows = Array.isArray(storedOrders)
    ? storedOrders.flatMap((order, index) =>
        order && typeof order === "object"
          ? [{ order, index, key: `order-${index}` }]
          : [],
      )
    : [];
  const [params] = useSearchParams();
  const [searchId, setSearchId] = useState(params.get("id") || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const query = searchId.trim().toLowerCase();

  const filteredOrders = orderRows.filter(({ order }) => {
    const searchable = [order.id, order.product, ...productLines(order)]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      searchable.includes(query) &&
      (statusFilter === "all" || order.status === statusFilter)
    );
  });

  function updateStatus(orderIndex) {
    setOrders((previousOrders) => {
      if (!Array.isArray(previousOrders)) return previousOrders;

      return previousOrders.map((order, index) => {
        if (index !== orderIndex || !order) return order;

        const currentIndex = statuses.indexOf(order.status);
        if (currentIndex < 0 || currentIndex >= statuses.length - 1) {
          return order;
        }

        const newStatus = statuses[currentIndex + 1];
        const now = new Date().toISOString();
        const description =
          newStatus === "Shipped"
            ? "Your order has been shipped."
            : "Your order has been delivered successfully.";

        return {
          ...order,
          status: newStatus,
          history: [
            ...(Array.isArray(order.history) ? order.history : []),
            { status: newStatus, date: now, description },
          ],
        };
      });
    });
  }

  return (
    <div className="tracking-page">
      <div className="tracking-header">
        <h1>Order Tracking</h1>
        <p>Demo tracking · Advance the status manually to simulate delivery.</p>
      </div>

      <div className="tracking-filters">
        <input
          type="text"
          aria-label="Order ID"
          placeholder="Search by order ID or product"
          value={searchId}
          onChange={(event) => setSearchId(event.target.value)}
        />
        <label className="status-filter">
          Filter by status
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="tracking-results">
        {filteredOrders.length > 0 ? (
          filteredOrders.map(({ order, index, key }) => {
            const currentIndex = statuses.indexOf(order.status);
            const isKnownStatus = currentIndex >= 0;
            const orderStatus = isKnownStatus ? order.status : "Unknown";
            const quantity = Number(order.quantity);
            const total = Number(order.total);
            const history = Array.isArray(order.history)
              ? order.history.filter(
                  (item) => item && typeof item === "object",
                )
              : [];

            return (
              <div className="order-card" key={key}>
                <div className="order-top">
                  <div>
                    <span className="order-label">Order ID</span>
                    <h2>{order.id || "ID unavailable"}</h2>
                  </div>

                  <span
                    className={`order-status ${orderStatus.toLowerCase()}`}
                  >
                    {orderStatus}
                  </span>
                </div>

                <div className="order-details">
                  <div className="order-products">
                    <span>Products</span>
                    <ul>
                      {productLines(order).map((line, productIndex) => (
                        <li key={`product-${productIndex}`}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span>Quantity</span>
                    <strong>
                      {Number.isFinite(quantity) ? quantity : "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Total Price</span>
                    <strong>
                      {Number.isFinite(total)
                        ? `${total.toLocaleString("en-US")} ₸`
                        : "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Order Date</span>
                    <strong>{formatDate(order.date)}</strong>
                  </div>
                </div>

                <div className="timeline-section">
                  <h3>Delivery Progress</h3>
                  <div className="order-timeline">
                    {statuses.map((status, statusIndex) => (
                      <div
                        className={`timeline-step ${
                          statusIndex < currentIndex
                            ? "completed"
                            : statusIndex === currentIndex
                              ? "current"
                              : ""
                        }`}
                        key={status}
                      >
                        <div className="timeline-circle">
                          {statusIndex < currentIndex ? "✓" : statusIndex + 1}
                        </div>
                        <span>{status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="history-section">
                  <h3>Status History</h3>
                  <div className="history-list">
                    {history.map((item, historyIndex) => (
                      <div
                        className="history-item"
                        key={`history-${historyIndex}`}
                      >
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
                  onClick={() => updateStatus(index)}
                  disabled={!isKnownStatus || order.status === "Delivered"}
                >
                  {!isKnownStatus
                    ? "Status unavailable"
                    : order.status === "Delivered"
                      ? "Order Delivered"
                      : "Update Order Status"}
                </button>
              </div>
            );
          })
        ) : orderRows.length === 0 ? (
          <div className="no-orders">
            <h3>No orders in your history yet</h3>
            <p>Orders saved in this browser will appear here.</p>
          </div>
        ) : (
          <div className="no-orders">
            <h3>No matching orders</h3>
            <p>Try another order ID, product name, or status.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTracking;
