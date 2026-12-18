import { createFileRoute } from "@tanstack/react-router";

import { validateSearch } from "@comparison/dashboard/products/model";
import { productsQuery } from "@comparison/dashboard/products/queries";
import { ProductList } from "@comparison/dashboard/products/components";

import { ProductDetailsLink } from "@/features/products/ProductDetailsLink";

export const Route = createFileRoute("/products/")({
  validateSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    context.queryClient.fetchQuery(productsQuery(deps)),
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const data = Route.useLoaderData();
  const navigate = Route.useNavigate();

  return (
    <ProductList
      search={search}
      data={data}
      onSearchChange={(next) => void navigate({ search: next })}
      renderProductLink={(product) => (
        <ProductDetailsLink productId={product.id} />
      )}
    />
  );
}
