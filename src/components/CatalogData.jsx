import { useEffect, useState } from "react";
import Loader from "./Loader";

// If the server never answers, stop waiting and show the error + Retry.
const REQUEST_TIMEOUT_MS = 15000;

// Render prop lets the catalog, favorites and product page share request states.
export default function CatalogData({ render, items, onLoaded }) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState({});

  useEffect(() => {
    if (items) {
      return;
    }

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
    async function load() {
      try {
        const response = await fetch("/api/products.json", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw Error("HTTP " + response.status);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw Error("Invalid catalog");
        }

        if (!controller.signal.aborted) {
          setResult({ data });
          onLoaded?.(data);
        }
      } catch {
        // Aborted by cleanup -> ignore. Aborted by our timeout -> show error.
        if (!controller.signal.aborted || timedOut) setResult({ error: true });
      } finally {
        clearTimeout(timeoutId);
      }
    }
    load();
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [attempt, items, onLoaded]);

  const products = items ?? result.data;

  if (result.error) {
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
  }

  if (!products) {
    return (
      <div className="notice loader-wrap">
        <Loader label="Loading products…" />
      </div>
    );
  }

  if (!products.length) {
    return <p className="notice">No products available.</p>;
  }

  return render(products);
}
