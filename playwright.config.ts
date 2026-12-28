import { defineConfig, devices } from "@playwright/test";

/** Тесты идут по готовой сборке: сначала npm run build. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:3123", ...devices["Pixel 7"], channel: process.env.PW_CHANNEL ?? "chrome", serviceWorkers: "block" },
  webServer: { command: "npx serve out -l 3123 -L", url: "http://localhost:3123", reuseExistingServer: true },
});
