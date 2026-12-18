import { Link } from "@tanstack/react-router";

import type { Product } from "@comparison/dashboard/products/model";

type ProductDetailsLinkProps = {
  productId: Product["id"];
};

export function ProductDetailsLink({
  productId,
}: ProductDetailsLinkProps) {
  return (
    <Link
      to="/products/$productId"
      params={{ productId }}
    >
      View
    </Link>
  );
}
