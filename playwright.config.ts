import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  reporter: [
    ["list"],
    ["json", { outputFile: "evidence/playwright.json" }],
  ],
  use: {
    channel: "chrome",
    headless: true,
    viewport: { width: 1100, height: 820 },
  },
  webServer: process.env.PAGES_URL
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
