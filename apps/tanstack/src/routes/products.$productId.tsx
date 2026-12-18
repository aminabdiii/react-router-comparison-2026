import { createFileRoute, Link } from "@tanstack/react-router";

import { defaultProductSearch } from "@comparison/dashboard/products/model";
import { productQuery } from "@comparison/dashboard/products/queries";
import { Detail } from "@comparison/dashboard/products/components";

export const Route = createFileRoute("/products/$productId")({
  loader: ({ context, params }) =>
    context.queryClient.fetchQuery(productQuery(params.productId)),
  component: Product,
});

function Product() {
  const product = Route.useLoaderData();

  return (
    <Detail
      product={product}
      back={
        <Link
          to="/products"
          search={defaultProductSearch}
        >
          All products
        </Link>
      }
    />
  );
}
