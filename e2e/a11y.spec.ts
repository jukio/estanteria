import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
  AUTH_FILE,
  SKIP_NO_CREDENTIALS,
  SKIP_NO_SUPABASE,
  hasCredentials,
  hasSupabaseEnv,
} from "./env";
import { expectLibraryLoaded } from "./helpers";

test.skip(!hasSupabaseEnv(), SKIP_NO_SUPABASE);

const SCHEMES = ["light", "dark"] as const;

async function expectNoViolations(page: import("@playwright/test").Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(
    violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) })),
  ).toEqual([]);
}

for (const colorScheme of SCHEMES) {
  test.describe(`accesibilidad (${colorScheme})`, () => {
    // Cards fade in (`rise`, 0.35 s): axe would measure contrast on half-transparent text. The app honours
    // prefers-reduced-motion, so we audit the settled state deterministically instead of racing the animation.
    test.use({ colorScheme, reducedMotion: "reduce" });

    for (const path of ["/", "/login", "/registro"]) {
      test(`${path} no tiene violaciones WCAG A/AA`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectNoViolations(page);
      });
    }

    test.describe("con sesión", () => {
      test.skip(!hasCredentials(), SKIP_NO_CREDENTIALS);
      test.use({ storageState: hasCredentials() ? AUTH_FILE : undefined });

      test("/libros no tiene violaciones WCAG A/AA", async ({ page }) => {
        await page.goto("/libros");
        await expectLibraryLoaded(page);
        await expect(page.getByRole("article").first()).toBeVisible();
        await expectNoViolations(page);
      });
    });
  });
}
