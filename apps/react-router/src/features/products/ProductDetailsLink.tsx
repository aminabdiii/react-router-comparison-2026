import { href, Link } from "react-router";

import { productQuery } from "@comparison/dashboard/products/queries";
import { queryClient } from "@comparison/dashboard/query-client";
import type { Product } from "@comparison/dashboard/products/model";

type ProductDetailsLinkProps = {
  productId: Product["id"];
};

export function ProductDetailsLink({
  productId,
}: ProductDetailsLinkProps) {
  // Framework link prefetch warms route resources. Warm the client Query cache explicitly.
  const prefetchProduct = () =>
    void queryClient.prefetchQuery(productQuery(productId));

  return (
    <Link
      to={href("/products/:productId", { productId })}
      prefetch="intent"
      onMouseEnter={prefetchProduct}
      onFocus={prefetchProduct}
    >
      View
    </Link>
  );
}
