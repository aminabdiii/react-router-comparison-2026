import { fileURLToPath } from "node:url";

import { defineConfig } from "vite";
import { reactRouter } from "@react-router/dev/vite";

import { demoApi } from "@comparison/dashboard/products/fixture-api";

export default defineConfig({
  base: process.env.ROUTER_BASE ?? "/",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [demoApi(), reactRouter()],
});
