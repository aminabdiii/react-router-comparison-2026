import {
  Links,
  Meta,
  Outlet,
  Scripts,
  Link,
  href,
  useNavigation,
  useRouteError,
} from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@comparison/dashboard/query-client";
import { Shell, Failure } from "@comparison/dashboard/ui";
import "@comparison/dashboard/styles.css";

export default function App() {
  const navigation = useNavigation();

  return (
    <QueryClientProvider client={queryClient}>
      <Shell
        name="React Router"
        links={
          <>
            <Link to={href("/products")}>Products</Link>
            <Link to={href("/admin")}>Admin</Link>
          </>
        }
        pending={navigation.state !== "idle"}
      >
        <Outlet />
      </Shell>
    </QueryClientProvider>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
        {import.meta.env.VITE_STATIC_DEMO === "true" && (
          <script src={`${import.meta.env.BASE_URL}restore-path.js`} />
        )}
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return <p role="status">Loading products…</p>;
}

export function ErrorBoundary() {
  return (
    <main>
      <Failure
        error={useRouteError()}
        back={<Link to={href("/products")}>Products</Link>}
      />
    </main>
  );
}
