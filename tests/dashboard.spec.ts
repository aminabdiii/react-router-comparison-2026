import { test, expect } from "@playwright/test";

import type { Page } from "@playwright/test";

async function holdRequest(page: Page, url: RegExp) {
  const { promise, resolve } = Promise.withResolvers<void>();
  await page.route(
    url,
    async (route) => {
      await promise;
      await route.continue();
    },
    { times: 1 },
  );

  return resolve;
}

for (const [router, port] of [
  ["react-router", 4173],
  ["tanstack", 4174],
] as const) {
  const pagesUrl = process.env.PAGES_URL?.replace(/\/$/, "");
  const base = pagesUrl
    ? `${pagesUrl}/${router}`
    : `http://localhost:${port}`;
  const apiPath = `${new URL(base).pathname.replace(/\/$/, "")}/api/products`;
  const listPath = pagesUrl ? `${apiPath}.json?` : `${apiPath}?`;
  const detailPath = `${apiPath}/1${pagesUrl ? ".json" : ""}`;
  test(
    router + " · URL, history, refresh and detail",
    async ({ page }) => {
      await page.goto(
        base + "/products?page=-2&category=bad&sort=nope",
      );
      await expect(page.getByTestId("validated")).toBeVisible();
      expect(
        JSON.parse(await page.getByTestId("validated").innerText()),
      ).toEqual({
        q: "",
        category: "all",
        sort: "name",
        page: 1,
      });
      await expect(page.getByText("Atlas Keyboard")).toBeVisible();
      await page.screenshot({
        path: "evidence/" + router + "-invalid-url.png",
        fullPage: true,
      });
      await page.locator("aside").screenshot({
        path: "evidence/" + router + "-validated-state.png",
      });
      const filters = page.getByRole("combobox", { name: "Category" });
      const filterElement = await filters.elementHandle();
      // Hold the response beyond the router's default pending threshold.
      const releaseFilter = await holdRequest(
        page,
        /\/api\/products(?:\.json)?\?/,
      );
      try {
        await filters.selectOption("software");
        await expect(page).toHaveURL(/[?&]category=software(?:&|$)/);
        await expect(filters).toHaveValue("software");
        await expect(page.getByTestId("list-status")).toHaveText(
          "Updating products…",
        );
        await expect(page.getByTestId("query-state")).toHaveText(
          "Updating previous results",
        );
        await page.waitForTimeout(1100);
        await expect(filters).toBeVisible();
        await expect(page.getByText("Atlas Keyboard")).toBeVisible();
        expect(
          await filterElement?.evaluate(
            (element) => element.isConnected,
          ),
        ).toBe(true);
        await expect(
          page.getByRole("button", { name: "Next" }),
        ).toBeDisabled();
      } finally {
        releaseFilter();
      }
      await expect(
        page.getByText("5 products · Page 1 of 2"),
      ).toBeVisible();
      await page
        .getByRole("combobox", { name: "Sort" })
        .selectOption("price");
      await expect(page.getByText("Kite Notes")).toBeVisible();
      await page.getByRole("button", { name: "Next" }).click();
      await expect(
        page.getByText("5 products · Page 2 of 2"),
      ).toBeVisible();
      await page.reload();
      await expect(
        page.getByText("5 products · Page 2 of 2"),
      ).toBeVisible();
      await page.goBack();
      await expect(
        page.getByText("5 products · Page 1 of 2"),
      ).toBeVisible();
      await page.goForward();
      await expect(
        page.getByText("5 products · Page 2 of 2"),
      ).toBeVisible();
      await page.getByRole("link", { name: "View" }).first().click();
      await expect(
        page.getByRole("heading", { name: "Flux Studio" }),
      ).toBeVisible();
      await page.goto(base + "/products?q=123");
      await expect(page.getByTestId("validated")).toContainText(
        '"q":"123"',
      );
      await page.getByRole("textbox", { name: "Search" }).fill("Atlas");
      await page.getByRole("button", { name: "Search" }).click();
      await expect(
        page.getByText("1 products · Page 1 of 1"),
      ).toBeVisible();
    },
  );
  test(router + " · preload and cache", async ({ page }, testInfo) => {
    const requests: string[] = [];
    page.on("request", (req) => {
      if (req.url().includes("/api/"))
        requests.push(
          new URL(req.url()).pathname + new URL(req.url()).search,
        );
    });
    await page.goto(base + "/products");
    await expect(page.getByText("Atlas Keyboard")).toBeVisible();
    const link = page.getByRole("link", { name: "View" }).first();
    const response = page.waitForResponse((resp) =>
      resp.url().endsWith(detailPath),
    );
    await link.hover();
    await expect
      .poll(() => requests.filter((r) => r === detailPath).length)
      .toBe(1);
    await response;
    const beforeClick = [...requests];
    await link.click();
    await expect(
      page.getByRole("heading", { name: "Atlas Keyboard" }),
    ).toBeVisible();
    await page.goBack();
    await expect(page.getByText("Atlas Keyboard")).toBeVisible();
    expect(requests.filter((r) => r === detailPath)).toHaveLength(1);
    expect(requests.filter((r) => r.startsWith(listPath))).toHaveLength(
      1,
    );
    await testInfo.attach("requests", {
      body: JSON.stringify(
        { beforeClick, afterBack: requests },
        null,
        2,
      ),
      contentType: "application/json",
    });
    await page.screenshot({
      path: "evidence/" + router + "-dashboard.png",
    });
  });
  test(router + " · auth, pending and errors", async ({ page }) => {
    await page.goto(base + "/admin");
    await expect(
      page.getByRole("heading", { name: "Sign in" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(
      page.getByRole("heading", { name: "Admin" }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Admin" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByRole("heading", { name: "Sign in" }),
    ).toBeVisible();
    await page.goto(base + "/products/999");
    await expect(page.getByRole("alert")).toContainText(
      "Product not found",
    );
    await page.goto(base + "/products?q=fail");
    await expect(page.getByRole("alert")).toContainText(
      "Product service unavailable",
    );
    await page.goto(base + "/products?page=2");
    await expect(
      page.getByText("12 products · Page 2 of 3"),
    ).toBeVisible();
  });
  test(
    router +
      " · initial loading, detail loading and responsive comparison",
    async ({ page }) => {
      const releaseList = await holdRequest(
        page,
        /\/api\/products(?:\.json)?\?/,
      );
      try {
        await page.goto(base + "/products", {
          waitUntil: "domcontentloaded",
        });
        await expect(
          page.getByRole("heading", { name: "Products", exact: true }),
        ).toBeVisible();
        await expect(page.getByTestId("list-status")).toHaveText(
          "Loading products…",
        );
        await expect(page.getByTestId("query-state")).toHaveText(
          "Initial loading",
        );
        await expect(
          page.getByRole("combobox", { name: "Category" }),
        ).toBeVisible();
        await expect(page.getByRole("navigation")).toBeVisible();
      } finally {
        releaseList();
      }
      await expect(page.getByTestId("query-state")).toHaveText("Ready");
      await expect(page.getByText("Atlas Keyboard")).toBeVisible();

      const detailEndpoint = new RegExp(
        `${detailPath.replace(/\./g, "\\.")}$`,
      );
      const releaseDetail = await holdRequest(page, detailEndpoint);
      try {
        await page.getByRole("link", { name: "View" }).first().click();
        await expect(page.getByTestId("detail-status")).toHaveText(
          "Loading product…",
        );
        await expect(page.getByRole("navigation")).toBeVisible();
        await expect(
          page.getByRole("link", { name: "All products" }),
        ).toBeVisible();
        await page.waitForTimeout(1100);
        await expect(page.getByTestId("detail-status")).toBeVisible();
        await expect(page.getByRole("navigation")).toBeVisible();
      } finally {
        releaseDetail();
      }
      await expect(
        page.getByRole("heading", { name: "Atlas Keyboard" }),
      ).toBeVisible();
      await page.goBack();
      await expect(page.getByTestId("query-state")).toHaveText("Ready");
      await expect(
        page.getByRole("heading", { name: "How the routing differs" }),
      ).toBeVisible();
      await expect(
        page.getByText("Tie in tested request count"),
      ).toBeVisible();
      await expect(
        page.getByText("TanStack advantage", { exact: true }),
      ).toBeVisible();
      const sourceLinks = page.locator(".comparison-implementations a");
      await expect(sourceLinks).toHaveCount(8);
      for (const link of await sourceLinks.all()) {
        await expect(link).toHaveAttribute(
          "href",
          /github\.com\/aminabdiii\/react-router-comparison-2026\/blob\/main\/apps\/.+\.tsx$/,
        );
      }
      await page.screenshot({
        path: `evidence/${router}-comparison-desktop.png`,
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(
        page.getByRole("heading", { name: "How the routing differs" }),
      ).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(390);
      await page.screenshot({
        path: `evidence/${router}-comparison-mobile.png`,
        fullPage: true,
      });
    },
  );

  test(
    router + " · rapid URL changes keep only the latest results",
    async ({ page }) => {
      await page.goto(base + "/products");
      await expect(page.getByTestId("query-state")).toHaveText("Ready");
      const filters = page.getByRole("combobox", { name: "Category" });
      const releaseSoftware = await holdRequest(
        page,
        /\/api\/products(?:\.json)?\?.*category=software/,
      );
      try {
        await filters.selectOption("software");
        await expect(page.getByTestId("list-status")).toHaveText(
          "Updating products…",
        );
        await filters.selectOption("hardware");
        await expect(page).toHaveURL(/[?&]category=hardware(?:&|$)/);
        await expect(
          page.getByText("7 products · Page 1 of 2"),
        ).toBeVisible();
        await expect(page.getByTestId("query-state")).toHaveText(
          "Ready",
        );
      } finally {
        releaseSoftware();
      }
      await expect(filters).toHaveValue("hardware");
      await expect(
        page.getByText("7 products · Page 1 of 2"),
      ).toBeVisible();
    },
  );
}
