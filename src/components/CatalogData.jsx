import { useEffect, useState } from "react";

// Render prop lets the catalog, favorites and product page share request states.
export default function CatalogData({ render, items, onLoaded }) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState({});
  useEffect(() => {
    if (items) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/products.json", {
          signal: controller.signal,
        });
        if (!response.ok) throw Error("HTTP " + response.status);
        const data = await response.json();
        if (!Array.isArray(data)) throw Error("Invalid catalog");
        if (!controller.signal.aborted) {
          setResult({ data });
          onLoaded?.(data);
        }
      } catch {
        if (!controller.signal.aborted) setResult({ error: true });
      }
    }
    load();
    return () => controller.abort();
  }, [attempt, items, onLoaded]);
  const products = items ?? result.data;
  if (result.error)
    return (
      <section className="notice" role="alert">
        Catalog unavailable.{" "}
        <button
          className="button button-primary"
          onClick={() => {
            setResult({});
            retry((n) => n + 1);
          }}
        >
          Retry
        </button>
      </section>
    );
  if (!products)
    return (
      <p className="notice" role="status">
        Loading products…
      </p>
    );
  if (!products.length)
    return <p className="notice">No products available.</p>;
  return render(products);
}
