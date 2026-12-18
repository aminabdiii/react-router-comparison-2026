import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { validateSearch } from "@comparison/dashboard/products/model";
import { productsQuery } from "@comparison/dashboard/products/queries";
import { ProductList } from "@comparison/dashboard/products/components";

import { ProductDetailsLink } from "@/features/products/ProductDetailsLink";

export const Route = createFileRoute("/products/")({
  validateSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(productsQuery(deps));
  },
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = useQuery(productsQuery(search));

  return (
    <ProductList
      search={search}
      query={query}
      router="tanstack-router"
      onSearchChange={(next) => void navigate({ search: next })}
      renderProductLink={(product) => (
        <ProductDetailsLink productId={product.id} />
      )}
    />
  );
}
