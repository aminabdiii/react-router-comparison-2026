import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import {
  type Product,
  type ProductPage,
  type ProductSearch,
  listProducts,
  writeSearch,
} from "./model";

const staticDemo = import.meta.env.VITE_STATIC_DEMO === "true";
const apiBase = `${import.meta.env.BASE_URL}api/products`;

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, cache: "no-store" });

  if (staticDemo) {
    // Match the fixture server's simulated latency in the static demo.
    await new Promise<void>((resolve) => setTimeout(resolve, 280));
    signal.throwIfAborted();
  }
  if (!res.ok) {
    if (staticDemo && res.status === 404)
      throw new Error("Product not found");
    const body: { message: string } = await res.json();
    throw new Error(body.message);
  }

  return res.json() as Promise<T>;
}

async function fetchProducts(
  search: ProductSearch,
  signal: AbortSignal,
) {
  const query = writeSearch(search);
  if (!staticDemo)
    return get<ProductPage>(`${apiBase}?${query}`, signal);

  // GitHub Pages serves JSON fixtures; the same domain function filters them.
  const catalog = await get<Product[]>(
    `${apiBase}.json?${query}`,
    signal,
  );
  if (search.q === "fail")
    throw new Error("Product service unavailable");

  return listProducts(search, catalog);
}

export const productsQuery = (search: ProductSearch) =>
  queryOptions({
    queryKey: ["products", search],
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => fetchProducts(search, signal),
  });

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: ["product", id],
    queryFn: ({ signal }) =>
      get<Product>(
        `${apiBase}/${encodeURIComponent(id)}${staticDemo ? ".json" : ""}`,
        signal,
      ),
  });
