import {
  createRootRouteWithContext,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";

import { defaultProductSearch } from "@comparison/dashboard/products/model";
import { Shell } from "@comparison/dashboard/ui";

import type { QueryClient } from "@tanstack/react-query";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({ component: RootLayout });

function RootLayout() {
  const pending = useRouterState({
    select: (state) => state.isLoading,
  });

  return (
    <Shell
      name="TanStack Router"
      links={
        <>
          <Link
            to="/products"
            search={defaultProductSearch}
          >
            Products
          </Link>
          <Link to="/admin">Admin</Link>
        </>
      }
      pending={pending}
    >
      <Outlet />
    </Shell>
  );
}
