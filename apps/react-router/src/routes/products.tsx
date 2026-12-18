import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";

import {
  readSearch,
  writeSearch,
} from "@comparison/dashboard/products/model";
import { queryClient } from "@comparison/dashboard/query-client";
import { productsQuery } from "@comparison/dashboard/products/queries";
import { ProductList } from "@comparison/dashboard/products/components";

import { ProductDetailsLink } from "@/features/products/ProductDetailsLink";

import type { Route } from "./+types/products";

export function clientLoader({ request }: Route.ClientLoaderArgs) {
  const search = readSearch(new URL(request.url).searchParams);

  void queryClient.prefetchQuery(productsQuery(search));
}

export default function ProductsPage() {
  const [params, setSearchParams] = useSearchParams();
  const search = readSearch(params);
  const query = useQuery(productsQuery(search));

  return (
    <ProductList
      search={search}
      query={query}
      router="react-router"
      onSearchChange={(next) => setSearchParams(writeSearch(next))}
      renderProductLink={(product) => (
        <ProductDetailsLink productId={product.id} />
      )}
    />
  );
}
