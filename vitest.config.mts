import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "**/*.test.*",
        "src/test/**",
        "**/*.d.ts",
        // Pure composition (no logic of their own); exercised end to end by Playwright instead.
        "src/app/layout.tsx",
        "src/app/page.tsx",
        "src/app/login/page.tsx",
        "src/app/registro/page.tsx",
        "src/app/*/loading.tsx",
        "src/proxy.ts",
      ],
      thresholds: {
        // The core (rules and use cases) is held to the strict bar...
        "src/domain/**": { lines: 90, functions: 90, branches: 85, statements: 90 },
        "src/application/**": { lines: 90, functions: 90, branches: 85, statements: 90 },
        // ...and everything else to a global floor (see README, Calidad y tests).
        lines: 95,
        functions: 95,
        branches: 90,
        statements: 95,
      },
    },
  },
});
