import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://localhost:4173",
    locale: "pt-BR",
    colorScheme: "light",
    trace: "on-first-retry",
  },
  // The one that goes to production, with what it can load
  webServer: {
    command: "yarn build && yarn preview",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "computer", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
});
