import { expect, test, type Page } from "@playwright/test";
import {
  AUTH_FILE,
  SKIP_NO_CREDENTIALS,
  SKIP_NO_SUPABASE,
  hasCredentials,
  hasSupabaseEnv,
} from "./env";
import { bookCard, deleteBooksTitled } from "./helpers";

test.skip(!hasSupabaseEnv(), SKIP_NO_SUPABASE);

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

test.describe("sin desbordamiento horizontal a 360px", () => {
  for (const path of ["/", "/login", "/registro"]) {
    test(`página pública ${path}`, async ({ page }) => {
      await page.goto(path);
      await expectNoHorizontalOverflow(page);
    });
  }

  test.describe("con sesión", () => {
    test.skip(!hasCredentials(), SKIP_NO_CREDENTIALS);
    test.use({ storageState: hasCredentials() ? AUTH_FILE : undefined });

    let title = "";

    test.beforeEach(() => {
      // ~160 characters with no spaces: the worst case for wrapping.
      title = `E2E-Largo-${Date.now()}-${"x".repeat(140)}`;
    });

    test.afterEach(async ({ page }) => {
      await deleteBooksTitled(page, title);
    });

    test("/libros con un libro de título y autor larguísimos, valorado y confirmando el borrado", async ({
      page,
    }) => {
      await page.goto("/libros");
      await expect(page.getByRole("heading", { level: 1, name: "Mi estantería" })).toBeVisible();

      await page.getByLabel("Título", { exact: true }).fill(title);
      await page.getByLabel("Autor", { exact: true }).fill(`Autor-${"y".repeat(110)}`);
      await page.getByRole("button", { name: "Añadir libro" }).click();

      const card = bookCard(page, title);
      await expect(card).toBeVisible();
      await card.getByRole("button", { name: "Leído" }).click();
      await expect(card.getByRole("button", { name: "Leído" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await card.getByRole("button", { name: "5 estrellas" }).click();
      await expect(card.getByRole("button", { name: "5 estrellas" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await card.getByRole("button", { name: `Eliminar ${title}` }).click();
      await expect(card.getByText("¿Seguro?")).toBeVisible();

      await expectNoHorizontalOverflow(page);
    });
  });
});
