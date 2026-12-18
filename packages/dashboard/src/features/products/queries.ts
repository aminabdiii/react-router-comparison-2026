import { queryOptions } from "@tanstack/react-query";

import {
  type Product,
  type ProductPage,
  type ProductSearch,
  writeSearch,
} from "./model";

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    const body: { message: string } = await res.json();
    throw new Error(body.message);
  }

  return res.json() as Promise<T>;
}

export const productsQuery = (search: ProductSearch) =>
  queryOptions({
    queryKey: ["products", search],
    queryFn: ({ signal }) =>
      get<ProductPage>("/api/products?" + writeSearch(search), signal),
  });

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: ["product", id],
    queryFn: ({ signal }) =>
      get<Product>("/api/products/" + encodeURIComponent(id), signal),
  });
