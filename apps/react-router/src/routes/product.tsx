import { Link, href } from "react-router";

import { queryClient } from "@comparison/dashboard/query-client";
import { productQuery } from "@comparison/dashboard/products/queries";
import { Detail } from "@comparison/dashboard/products/components";

import type { Route } from "./+types/product";

export function clientLoader({ params }: Route.ClientLoaderArgs) {
  return queryClient.fetchQuery(productQuery(params.productId));
}

export default function Product({ loaderData }: Route.ComponentProps) {
  return (
    <Detail
      product={loaderData}
      back={<Link to={href("/products")}>All products</Link>}
    />
  );
}
