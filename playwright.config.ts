import { defineConfig } from "@playwright/test";

const publishedDemo = Boolean(process.env.PAGES_URL);

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: publishedDemo ? 120_000 : 30_000,
  expect: { timeout: publishedDemo ? 20_000 : 5_000 },
  reporter: [
    ["list"],
    ["json", { outputFile: "evidence/playwright.json" }],
  ],
  use: {
    channel: "chrome",
    headless: true,
    viewport: { width: 1100, height: 820 },
  },
  webServer: publishedDemo
    ? undefined
    : [
        {
          command: "npm run preview --workspace react-router-dashboard",
          url: "http://localhost:4173",
          reuseExistingServer: false,
        },
        {
          command:
            "npm run preview --workspace tanstack-router-dashboard",
          url: "http://localhost:4174",
          reuseExistingServer: false,
        },
      ],
});
