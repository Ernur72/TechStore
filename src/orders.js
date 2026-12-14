export const STORAGE_KEY = "techstore_orders";

// Read-only load: unlike useLocalStorage it never writes defaults back.
export function loadOrders() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : initialOrders;
  } catch {
    return initialOrders;
  }
}

export const initialOrders = [
  {
    id: "TS-1001",
    product: "Smartphone",
    quantity: 1,
    total: 350000,
    date: "2026-11-20T10:30:00",
    status: "Processing",
    history: [
      {
        status: "Processing",
        date: "2026-11-20T10:30:00",
        description: "Your order has been placed successfully.",
      },
    ],
  },
  {
    id: "TS-1002",
    product: "Laptop",
    quantity: 1,
    total: 550000,
    date: "2026-11-21T14:15:00",
    status: "Shipped",
    history: [
      {
        status: "Processing",
        date: "2026-11-21T14:15:00",
        description: "Your order has been placed successfully.",
      },
      {
        status: "Shipped",
        date: "2026-11-22T09:00:00",
        description: "Your order has been shipped.",
      },
    ],
  },
  {
    id: "TS-1003",
    product: "Headphones",
    quantity: 2,
    total: 150000,
    date: "2026-11-23T12:00:00",
    status: "Delivered",
    history: [
      {
        status: "Processing",
        date: "2026-11-23T12:00:00",
        description: "Your order has been placed successfully.",
      },
      {
        status: "Shipped",
        date: "2026-11-24T08:30:00",
        description: "Your order has been shipped.",
      },
      {
        status: "Delivered",
        date: "2026-11-25T16:45:00",
        description: "Your order has been delivered successfully.",
      },
    ],
  },
];
