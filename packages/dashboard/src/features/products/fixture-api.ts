import { listProducts, products, readSearch } from "./model.ts";

import type { Plugin, Connect } from "vite";

const api: Connect.NextHandleFunction = (req, res, next) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (!url.pathname.startsWith("/api/")) return next();
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  setTimeout(() => {
    if (url.pathname === "/api/products") {
      if (url.searchParams.get("q") === "fail") {
        res.statusCode = 503;
        res.end(
          JSON.stringify({ message: "Product service unavailable" }),
        );
      } else {
        res.end(
          JSON.stringify(listProducts(readSearch(url.searchParams))),
        );
      }

      return;
    }
    const product = products.find(
      (product) => url.pathname === "/api/products/" + product.id,
    );
    if (!product) res.statusCode = 404;
    res.end(
      JSON.stringify(product ?? { message: "Product not found" }),
    );
  }, 280);
};

export function demoApi(): Plugin {
  return {
    name: "fixture-api",
    configureServer(server) {
      server.middlewares.use(api);
    },
    configurePreviewServer(server) {
      server.middlewares.use(api);
    },
  };
}
