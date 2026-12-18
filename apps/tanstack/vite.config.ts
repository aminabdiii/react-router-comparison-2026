import { fileURLToPath } from "node:url";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

import { demoApi } from "@comparison/dashboard/products/fixture-api";

export default defineConfig({
  base: process.env.ROUTER_BASE ?? "/",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    demoApi(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
  ],
});
