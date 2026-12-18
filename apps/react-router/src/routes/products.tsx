import { useSearchParams } from "react-router";

import {
  readSearch,
  writeSearch,
} from "@comparison/dashboard/products/model";
import { queryClient } from "@comparison/dashboard/query-client";
import { productsQuery } from "@comparison/dashboard/products/queries";
import { ProductList } from "@comparison/dashboard/products/components";

import { ProductDetailsLink } from "@/features/products/ProductDetailsLink";

import type { Route } from "./+types/products";

export async function clientLoader({
  request,
}: Route.ClientLoaderArgs) {
  const search = readSearch(new URL(request.url).searchParams);

  return queryClient.fetchQuery(productsQuery(search));
}

export default function ProductsPage({
  loaderData,
}: Route.ComponentProps) {
  const [params, setSearchParams] = useSearchParams();
  const search = readSearch(params);

  return (
    <ProductList
      search={search}
      data={loaderData}
      onSearchChange={(next) => setSearchParams(writeSearch(next))}
      renderProductLink={(product) => (
        <ProductDetailsLink productId={product.id} />
      )}
    />
  );
}
