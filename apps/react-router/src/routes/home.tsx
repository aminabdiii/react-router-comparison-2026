import { redirect } from "react-router";

import { productsHref } from "@/features/products/productsHref";

export function clientLoader() {
  return redirect(productsHref());
}

export default function Home() {
  return null;
}
