import { spawnSync } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { products } from "../packages/dashboard/src/features/products/model.ts";

const output = "dist/pages";
const siteBase = "/react-router-comparison-2026/";
const apps = [
  {
    name: "react-router",
    workspace: "react-router-dashboard",
    build: "apps/react-router/build/client",
  },
  {
    name: "tanstack",
    workspace: "tanstack-router-dashboard",
    build: "apps/tanstack/dist",
  },
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp("pages/index.html", join(output, "index.html"));
await cp("pages/404.html", join(output, "404.html"));

for (const app of apps) {
  const base = `${siteBase}${app.name}/`;
  const result = spawnSync(
    "npm",
    ["run", "build", "--workspace", app.workspace],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        ROUTER_BASE: base,
        VITE_STATIC_DEMO: "true",
      },
    },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);

  const destination = join(output, app.name);
  await cp(app.build, destination, { recursive: true });
  await cp(
    "pages/restore-path.js",
    join(destination, "restore-path.js"),
  );

  if (app.name === "tanstack") {
    const indexPath = join(destination, "index.html");
    const html = await readFile(indexPath, "utf8");
    await writeFile(
      indexPath,
      html.replace(
        "<head>",
        `<head><script src="${base}restore-path.js"></script>`,
      ),
    );
  }

  const api = join(destination, "api/products");
  await mkdir(api, { recursive: true });
  await writeFile(`${api}.json`, JSON.stringify(products));
  for (const product of products) {
    await writeFile(
      join(api, `${product.id}.json`),
      JSON.stringify(product),
    );
  }
}
