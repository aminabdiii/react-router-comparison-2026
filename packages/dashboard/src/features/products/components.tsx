import "./styles.css";
import {
  validateSearch,
  type Product,
  type ProductPage,
  type ProductSearch,
} from "./model";

import type { ReactNode } from "react";

export function ProductList({
  search,
  data,
  onSearchChange,
  renderProductLink,
}: {
  search: ProductSearch;
  data: ProductPage;
  onSearchChange: (next: ProductSearch) => void;
  renderProductLink: (product: Product) => ReactNode;
}) {
  return (
    <>
      <div className="eyebrow">PRODUCT MANAGEMENT</div>
      <h1>Products</h1>
      <p className="muted">Browse and manage your inventory.</p>
      <form
        key={search.q}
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
      <p className="summary">
        {data.total} products · Page {search.page} of {data.pages}
      </p>
      <div className="table">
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
          disabled={search.page <= 1}
          onClick={() =>
            onSearchChange({ ...search, page: search.page - 1 })
          }
        >
          Previous
        </button>
        <button
          disabled={search.page >= data.pages}
          onClick={() =>
            onSearchChange({ ...search, page: search.page + 1 })
          }
        >
          Next
        </button>
      </footer>
      <aside>
        <span>Validated URL state</span>
        <code data-testid="validated">{JSON.stringify(search)}</code>
      </aside>
    </>
  );
}

export function Detail({
  product,
  back,
}: {
  product: Product;
  back: ReactNode;
}) {
  return (
    <>
      {back}
      <div className="eyebrow">PRODUCT / {product.id}</div>
      <h1>{product.name}</h1>
      <article>
        <p>Category: {product.category}</p>
        <p>Price: ${product.price}</p>
      </article>
    </>
  );
}
