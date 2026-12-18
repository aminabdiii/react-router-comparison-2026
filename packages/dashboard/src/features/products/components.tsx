import "./styles.css";
import { Failure } from "../../shared/ui";
import { RouterComparison, type DashboardRouter } from "./comparison";
import {
  validateSearch,
  type Product,
  type ProductPage,
  type ProductSearch,
} from "./model";

import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

export function ProductList({
  search,
  query,
  router,
  onSearchChange,
  renderProductLink,
}: {
  search: ProductSearch;
  query: UseQueryResult<ProductPage>;
  router: DashboardRouter;
  onSearchChange: (next: ProductSearch) => void;
  renderProductLink: (product: Product) => ReactNode;
}) {
  const { data, error, isFetching, isPlaceholderData } = query;
  const isUpdating = data !== undefined && isFetching;

  return (
    <>
      <div className="eyebrow">PRODUCT MANAGEMENT</div>
      <h1>Products</h1>
      <p className="muted">
        Browse and manage your inventory.{" "}
        <a href="#router-comparison">Compare implementations ↓</a>
      </p>
      <form
        className="product-filters"
        onSubmit={(e) => {
          e.preventDefault();
          onSearchChange({
            ...search,
            q: String(new FormData(e.currentTarget).get("q")),
            page: 1,
          });
        }}
      >
        <label>
          Search
          <input
            key={search.q}
            name="q"
            defaultValue={search.q}
            placeholder="Search products"
          />
        </label>
        <button>Search</button>
        <label>
          Category
          <select
            value={search.category}
            onChange={(e) =>
              onSearchChange(
                validateSearch({
                  ...search,
                  category: e.target.value,
                  page: 1,
                }),
              )
            }
          >
            <option value="all">All categories</option>
            <option value="hardware">Hardware</option>
            <option value="software">Software</option>
          </select>
        </label>
        <label>
          Sort
          <select
            value={search.sort}
            onChange={(e) =>
              onSearchChange(
                validateSearch({
                  ...search,
                  sort: e.target.value,
                  page: 1,
                }),
              )
            }
          >
            <option value="name">Name</option>
            <option value="price">Price</option>
          </select>
        </label>
      </form>
      {error ? (
        <section
          className="product-error"
          role="alert"
        >
          <h2>Unable to load products</h2>
          <p>{error.message}</p>
          <p>Change your search or filters to try again.</p>
        </section>
      ) : data ? (
        <>
          <p
            className="summary"
            role="status"
            data-testid="list-status"
          >
            {isUpdating
              ? "Updating products…"
              : `${data.total} products · Page ${search.page} of ${data.pages}`}
          </p>
          <div
            className="table"
            aria-busy={isUpdating}
          >
            <div className="row heading">
              <span>Product</span>
              <span>Category</span>
              <span>Price</span>
              <span></span>
            </div>
            {data.items.map((product) => (
              <div
                className="row"
                key={product.id}
              >
                <strong>{product.name}</strong>
                <span>{product.category}</span>
                <span>${product.price}</span>
                {renderProductLink(product)}
              </div>
            ))}
            {!data.items.length && (
              <p className="empty">No products on this page.</p>
            )}
          </div>
          <footer>
            <button
              disabled={isPlaceholderData || search.page <= 1}
              onClick={() =>
                onSearchChange({ ...search, page: search.page - 1 })
              }
            >
              Previous
            </button>
            <button
              disabled={isPlaceholderData || search.page >= data.pages}
              onClick={() =>
                onSearchChange({ ...search, page: search.page + 1 })
              }
            >
              Next
            </button>
          </footer>
        </>
      ) : (
        <p
          className="summary"
          role="status"
          data-testid="list-status"
        >
          Loading products…
        </p>
      )}
      <aside>
        <span>Validated URL state</span>
        <code data-testid="validated">{JSON.stringify(search)}</code>
      </aside>
      <RouterComparison
        router={router}
        query={query}
      />
    </>
  );
}

export function Detail({
  query,
  back,
}: {
  query: UseQueryResult<Product>;
  back: ReactNode;
}) {
  const { data: product, error } = query;

  return (
    <>
      {back}
      {error ? (
        <Failure error={error} />
      ) : product ? (
        <>
          <div className="eyebrow">PRODUCT / {product.id}</div>
          <h1>{product.name}</h1>
          <article>
            <p>Category: {product.category}</p>
            <p>Price: ${product.price}</p>
          </article>
        </>
      ) : (
        <p
          className="summary"
          role="status"
          data-testid="detail-status"
        >
          Loading product…
        </p>
      )}
    </>
  );
}
