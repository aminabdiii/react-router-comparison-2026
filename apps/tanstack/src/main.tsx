import { createRouter, RouterProvider } from "@tanstack/react-router";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "@comparison/dashboard/query-client";
import { Failure } from "@comparison/dashboard/ui";

import { routeTree } from "./routeTree.gen";
import "@comparison/dashboard/styles.css";

const router = createRouter({
  routeTree,
  basepath: import.meta.env.BASE_URL,
  parseSearch: (raw) => Object.fromEntries(new URLSearchParams(raw)),
  stringifySearch: (search) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(search)) {
      if (value !== undefined) params.set(key, String(value));
    }
    const query = params.toString();

    return query ? "?" + query : "";
  },
  defaultPreload: "intent",
  // Route preloads run their loaders; Query decides whether cached data is fresh.
  defaultPreloadStaleTime: 0,
  defaultPendingMs: 0,
  defaultPendingMinMs: 0,
  defaultPendingComponent: () => <p role="status">Loading products…</p>,
  defaultErrorComponent: ({ error }) => <Failure error={error} />,
  context: { queryClient },
});
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
);
