import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { defaultProductSearch } from "@comparison/dashboard/products/model";
import { productQuery } from "@comparison/dashboard/products/queries";
import { Detail } from "@comparison/dashboard/products/components";

export const Route = createFileRoute("/products/$productId")({
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(
      productQuery(params.productId),
    );
  },
  component: Product,
});

function Product() {
  const { productId } = Route.useParams();
  const query = useQuery(productQuery(productId));

  return (
    <Detail
      query={query}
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
