import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { validateSearch } from "@comparison/dashboard/products/model";
import { productsQuery } from "@comparison/dashboard/products/queries";
import { ProductList } from "@comparison/dashboard/products/components";

import { ProductDetailsLink } from "@/features/products/ProductDetailsLink";

export const Route = createFileRoute("/products/")({
  validateSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    // Start loading as soon as the URL changes; the list owns its pending UI.
    void context.queryClient.prefetchQuery(productsQuery(deps));
  },
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, error, isPlaceholderData } = useQuery({
    ...productsQuery(search),
    placeholderData: keepPreviousData,
  });

  if (error) throw error;

  return (
    <ProductList
      search={search}
      data={data}
      isUpdating={isPlaceholderData}
      onSearchChange={(next) => void navigate({ search: next })}
      renderProductLink={(product) => (
        <ProductDetailsLink productId={product.id} />
      )}
    />
  );
}
