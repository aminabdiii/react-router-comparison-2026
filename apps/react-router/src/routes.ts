import {
  type RouteConfig,
  route,
  index,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("products", "routes/products.tsx"),
  route("products/:productId", "routes/product.tsx"),
  route("login", "routes/login.tsx"),
  route("admin", "routes/admin.tsx"),
] satisfies RouteConfig;
