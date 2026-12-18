# What the comparison demonstrates

The implementation uses React Router 8.5.5 in Framework Mode with SSR disabled, TanStack Router 1.171.0 with a registered generated route tree, React 19.3.1, and TanStack Query 5.108.8. The lockfile records the complete dependency graph.

## Navigation and route refactoring

React Router's plain `Link to` accepts a path string. Its Framework Mode `href()` function verifies path patterns and required route parameters against generated types. TanStack connects the registered route tree to `Link`, navigation options, and route-specific hooks.

Try changing the path in each actual [React Router component](../apps/react-router/src/features/products/ProductDetailsLink.tsx) or [TanStack component](../apps/tanstack/src/features/products/ProductDetailsLink.tsx), then run the corresponding workspace's `check` command. Restore the original component after experimenting.

| Deliberate change                              | React Router Framework `href()` | TanStack `Link` |
| ---------------------------------------------- | ------------------------------- | --------------- |
| Misspell `products` as `produts`               | TS2345                          | TS2820          |
| Omit the required product ID                   | TS2554                          | TS2741          |
| Provide a numeric ID when a string is required | TS2322                          | TS2322          |
| Rename the detail route from products to items | TS2345                          | TS2322          |

A misspelling in a plain React Router `Link` passed the type checker. These compiler results came from changing and compiling the real product link components. The route rename script reproduces the final row.

Route types help detect invalid calls before deployment, while runtime handling still needs to account for input from outside the application.

References: [React Router type safety](https://reactrouter.com/explanation/type-safety), [href](https://reactrouter.com/api/utils/href), [TanStack type safety](https://tanstack.com/router/latest/docs/guide/type-safety).

## URL state

Both apps share a runtime validator which returns `ProductSearch`. The filter form uses the URL as the committed state, so refresh and browser history restore the view.

The React Router route calls `readSearch` in its loader and component, and `writeSearch` before updating the URL. TanStack associates `validateSearch` and `loaderDeps` with the route, so the route's hooks and navigation carry validated search types.

For the input `?page=-2&category=bad&sort=nope`, both apps returned:

```json
{
  "q": "",
  "category": "all",
  "sort": "name",
  "page": 1
}
```

To hold URL encoding constant during the comparison, the TanStack router uses native string query parameters rather than its default JSON-oriented search parsing.

References: [React Router useSearchParams](https://reactrouter.com/api/hooks/useSearchParams), [TanStack search parameters](https://tanstack.com/router/latest/docs/guide/search-params), [TanStack loader dependencies](https://tanstack.com/router/latest/docs/guide/data-loading).

## Loaders, preloading and cache

Both list and detail route loaders start Query's `prefetchQuery` without blocking the route. Each component observes the corresponding query with `useQuery`. The shared list query uses `keepPreviousData` while search values change, and the shared product UI keeps the form and previous results visible with an inline pending indicator. A cold product detail receives its own placeholder within the existing page shell. Both dashboards can recover from a failed list query by changing the filters. React Router's component sets `prefetch="intent"` and explicitly prefetches the product query on hover and focus. TanStack uses router-level intent preloading and `defaultPreloadStaleTime: 0`, allowing the router to invoke the loader and Query to decide freshness.

The shared in-dashboard comparison displays real Query state and links to each native implementation. Loading and the controlled cache/request scenario are equal. TanStack Router has an ergonomic advantage for this dashboard's typed search and navigation integration; the Framework Mode `href()` helper still provides generated path checking.

The shared fixture API responds after 280 ms and sends `Cache-Control: no-store`. The shared Query client uses a 60-second `staleTime`, disables retries and disables refetch on window focus. Each browser test starts in a separate context and uses production previews. The test waits for the hover-triggered detail response, clicks, navigates back, and checks the requested API paths.

| Observed API requests                       | React Router | TanStack Router |
| ------------------------------------------- | -----------: | --------------: |
| Initial products list                       |            1 |               1 |
| Hover first product detail                  |            1 |               1 |
| Click and go back (within freshness window) |            0 |               0 |

Actual paths in each app's trace:

```text
/api/products?q=&category=all&sort=name&page=1
/api/products/1
```

These counts apply to the tested scenario and shared Query configuration. No latency, throughput or bundle-size benchmark was performed.

References: [React Router Framework data loading](https://reactrouter.com/start/framework/data-loading), [Link prefetch](https://reactrouter.com/api/components/Link), [TanStack preloading](https://tanstack.com/router/latest/docs/guide/preloading), [External data loading](https://tanstack.com/router/latest/docs/guide/external-data-loading).

## Choosing a router

I prefer TanStack Router for a new TypeScript-heavy SPA where typed route contracts, validated shared URL state, and route-level preloading are central. React Router provides flexible adoption across Declarative, Data and Framework modes. Framework Mode offers features such as generated route types, SSR, actions and forms, which can make it an excellent choice for a new project too.

Both support pending and error UI, route-level loading, and protected navigation. Real authorization still needs to be enforced by an API or server.

Learn more: [React Router modes](https://reactrouter.com/start/modes), [TanStack Router overview](https://tanstack.com/router/latest/docs/overview).

## Verification

The shared Playwright suite contains five scenarios per router: URL validation and retained UI during slow filters; request preloading and caching; auth, pending and error behavior; initial and cold-detail loading plus the responsive comparison; and rapid URL changes. The test holds requests beyond the default pending threshold and checks committed URL values, retained DOM nodes and actual Query state. All ten scenarios passed against production builds.
