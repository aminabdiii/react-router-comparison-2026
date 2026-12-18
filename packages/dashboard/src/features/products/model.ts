export type Category = "all" | "hardware" | "software";

export type Sort = "name" | "price";

export type ProductSearch = {
  q: string;
  category: Category;
  sort: Sort;
  page: number;
};

export type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "all">;
  price: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  pages: number;
};

export const defaultProductSearch: ProductSearch = {
  q: "",
  category: "all",
  sort: "name",
  page: 1,
};

export function validateSearch(
  raw: Record<string, unknown>,
): ProductSearch {
  const page = Number(raw.page);

  return {
    q: typeof raw.q === "string" ? raw.q : "",
    category:
      raw.category === "hardware" || raw.category === "software"
        ? raw.category
        : "all",
    sort: raw.sort === "price" ? "price" : "name",
    page:
      Number.isSafeInteger(page) && page > 0 && page <= 1000 ? page : 1,
  };
}

export function readSearch(params: URLSearchParams): ProductSearch {
  return validateSearch(Object.fromEntries(params));
}

export function writeSearch(search: ProductSearch): URLSearchParams {
  return new URLSearchParams({ ...search, page: String(search.page) });
}

const productFixtures: [string, Product["category"], number][] = [
  ["Atlas Keyboard", "hardware", 89],
  ["Beacon Monitor", "hardware", 240],
  ["Cipher Editor", "software", 48],
  ["Delta Mouse", "hardware", 35],
  ["Echo Backup", "software", 25],
  ["Flux Studio", "software", 99],
  ["Glide Stand", "hardware", 45],
  ["Halo Headset", "hardware", 120],
  ["Ion Analytics", "software", 75],
  ["Juno Hub", "hardware", 65],
  ["Kite Notes", "software", 12],
  ["Lumen Camera", "hardware", 155],
];

export const products: Product[] = productFixtures.map(
  ([name, category, price], index) => ({
    id: String(index + 1),
    name,
    category,
    price,
  }),
);

const pageSize = 4;

export function listProducts(
  search: ProductSearch,
  catalog: Product[] = products,
): ProductPage {
  const matches = catalog
    .filter(
      (p) =>
        p.name.toLowerCase().includes(search.q.toLowerCase()) &&
        (search.category === "all" || p.category === search.category),
    )
    .sort((a, b) =>
      search.sort === "price"
        ? a.price - b.price
        : a.name.localeCompare(b.name),
    );

  return {
    items: matches.slice(
      (search.page - 1) * pageSize,
      search.page * pageSize,
    ),
    total: matches.length,
    pages: Math.max(1, Math.ceil(matches.length / pageSize)),
  };
}
