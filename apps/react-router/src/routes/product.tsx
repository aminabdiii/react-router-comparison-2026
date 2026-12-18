import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";

import { queryClient } from "@comparison/dashboard/query-client";
import { productQuery } from "@comparison/dashboard/products/queries";
import { Detail } from "@comparison/dashboard/products/components";

import { productsHref } from "@/features/products/productsHref";

import type { Route } from "./+types/product";

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  void queryClient.prefetchQuery(productQuery(params.productId));
}

export default function Product({ params }: Route.ComponentProps) {
  const query = useQuery(productQuery(params.productId));

  return (
    <Detail
      query={query}
      back={<Link to={productsHref()}>All products</Link>}
    />
  );
}
