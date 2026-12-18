import { href, redirect } from "react-router";

export function clientLoader() {
  return redirect(href("/products"));
}

export default function Home() {
  return null;
}
