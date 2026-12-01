import { defineConfig, devices } from "@playwright/test";

// Node 22 can read dotenv files natively; a missing .env.local (e.g. in CI) is fine.
try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local: rely on the variables already present in the environment.
}

const externalBaseUrl = process.env.E2E_BASE_URL;
const baseURL = externalBaseUrl ?? "http://localhost:3000";
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  globalTeardown: "./e2e/global-teardown.ts",
  outputDir: "test-results",
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    locale: "es-ES",
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "chromium",
      testIgnore: [/auth\.setup\.ts/, /responsive\.spec\.ts/],
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
    {
      name: "mobile",
      testMatch: /responsive\.spec\.ts/,
      // Pixel 5 emulation, narrowed to the 360px width the app must support.
      use: { ...devices["Pixel 5"], viewport: { width: 360, height: 740 } },
      dependencies: ["setup"],
    },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: "npm run build && npm run start",
        // TCP check: "/" answers 500 when Supabase settings are missing, which would never count as ready.
        port: 3000,
        reuseExistingServer: !isCI,
        timeout: 300_000,
      },
});
