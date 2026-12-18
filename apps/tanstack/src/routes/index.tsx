import { createFileRoute, redirect } from "@tanstack/react-router";

import { defaultProductSearch } from "@comparison/dashboard/products/model";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/products", search: defaultProductSearch });
  },
});
