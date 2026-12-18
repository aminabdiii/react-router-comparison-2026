import type { UseQueryResult } from "@tanstack/react-query";
import type { ProductPage } from "./model";

export type DashboardRouter = "react-router" | "tanstack-router";

const source =
  "https://github.com/aminabdiii/react-router-comparison-2026";

const comparisons = [
  {
    title: "Loading and retained results",
    result: "Tie",
    reactRouter: "clientLoader → prefetchQuery()",
    reactSource: "apps/react-router/src/routes/products.tsx",
    tanstackSource: "apps/tanstack/src/routes/products.index.tsx",
    tanstackRouter: "loader → prefetchQuery()",
    explanation:
      "Both lists observe the same Query options. Previous results remain visible during a filter request.",
  },
  {
    title: "Validated URL state",
    result: "TanStack advantage",
    reactSource: "apps/react-router/src/routes/products.tsx",
    tanstackSource: "apps/tanstack/src/routes/products.index.tsx",
    reactRouter:
      "readSearch(params)\nsetSearchParams(writeSearch(next))",
    tanstackRouter:
      "validateSearch + loaderDeps\nRoute.useSearch() + navigate({ search: next })",
    explanation:
      "Both validate external URLs. TanStack connects the validated search contract to navigation and loader dependencies.",
  },
  {
    title: "Typed route navigation",
    result: "Both catch stale typed paths",
    reactRouter: 'href("/products/:productId", { productId })',
    reactSource:
      "apps/react-router/src/features/products/ProductDetailsLink.tsx",
    tanstackSource:
      "apps/tanstack/src/features/products/ProductDetailsLink.tsx",
    tanstackRouter: 'to="/products/$productId"\nparams={{ productId }}',
    explanation:
      "Framework Mode checks generated paths with href(). TanStack checks registered paths directly in Link and navigate().",
  },
  {
    title: "Intent preloading and cache",
    result: "Tie in tested request count",
    reactRouter: 'prefetch="intent"\nqueryClient.prefetchQuery()',
    reactSource:
      "apps/react-router/src/features/products/ProductDetailsLink.tsx",
    tanstackSource: "apps/tanstack/src/main.tsx",
    tanstackRouter:
      'defaultPreload: "intent"\nloader → queryClient.prefetchQuery()',
    explanation:
      "The local production test observed one list request, one detail request on hover, and zero extra requests on click and Back within the shared 60-second freshness window.",
  },
];

export function RouterComparison({
  router,
  query,
}: {
  router: DashboardRouter;
  query: UseQueryResult<ProductPage>;
}) {
  const activeRouter =
    router === "react-router" ? "React Router" : "TanStack Router";
  const state = query.error
    ? "Error"
    : query.isPlaceholderData
      ? "Updating previous results"
      : query.isFetching
        ? query.data
          ? "Refreshing results"
          : "Initial loading"
        : "Ready";

  return (
    <section
      id="router-comparison"
      className="router-comparison"
      aria-labelledby="comparison-title"
    >
      <div className="comparison-heading">
        <div>
          <h2 id="comparison-title">How the routing differs</h2>
          <p>Same dashboard, data, and interaction design.</p>
        </div>
        <span className="comparison-current">
          Viewing {activeRouter}
        </span>
      </div>

      <div className="comparison-query">
        <div>
          <span>Live Query state</span>
          <strong data-testid="query-state">{state}</strong>
        </div>
        <div>
          <span>Fetch status</span>
          <code>{query.fetchStatus}</code>
        </div>
        <div>
          <span>Previous results shown</span>
          <code>{String(query.isPlaceholderData)}</code>
        </div>
      </div>

      <div className="comparison-items">
        {comparisons.map((comparison) => (
          <section
            className="comparison-item"
            key={comparison.title}
          >
            <div className="comparison-item-heading">
              <h3>{comparison.title}</h3>
              <span className="comparison-result">
                {comparison.result}
              </span>
            </div>
            <div className="comparison-implementations">
              <div>
                <a
                  href={`${source}/blob/main/${comparison.reactSource}`}
                >
                  React Router · Framework Mode ↗
                </a>
                <code>{comparison.reactRouter}</code>
              </div>
              <div>
                <a
                  href={`${source}/blob/main/${comparison.tanstackSource}`}
                >
                  TanStack Router ↗
                </a>
                <code>{comparison.tanstackRouter}</code>
              </div>
            </div>
            <p>{comparison.explanation}</p>
          </section>
        ))}
      </div>

      <div className="comparison-verdict">
        <span>Choice for this TypeScript-heavy dashboard</span>
        <h3>TanStack Router</h3>
        <p>
          Its route-level search and navigation contracts give it an
          integration advantage here. React Router Framework Mode
          remains a strong option for projects built around SSR, actions
          and forms. The tested request counts are equal; this
          comparison does not measure overall speed.
        </p>
        <a href={`${source}/blob/main/docs/comparison.md`}>
          Read the measured results and compiler diagnostics ↗
        </a>
      </div>
    </section>
  );
}
