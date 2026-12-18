import { href } from "react-router";

import {
  defaultProductSearch,
  writeSearch,
} from "@comparison/dashboard/products/model";

export function productsHref() {
  return `${href("/products")}?${writeSearch(defaultProductSearch)}`;
}
