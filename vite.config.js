import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import products from "./public/api/products.json" with { type: "json" };

// Read-only mock REST API. The JSON snapshot also works on a static host.
function installApi(server) {
  server.middlewares.use((req, res, next) => {
    const match = req.url.match(
      /^\/api\/products(?:\.json|\/(\d+))?(?:\?.*)?$/,
    );
    if (!match || req.method !== "GET") return next();
    const data = match[1]
      ? products.find((p) => String(p.id) === match[1])
      : products;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = data ? 200 : 404;
    res.end(JSON.stringify(data ?? { error: "Product not found" }));
  });
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: "shop-api",
      configureServer: installApi,
      configurePreviewServer: installApi,
    },
  ],
  test: { environment: "jsdom" },
});
