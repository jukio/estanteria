import { expect, test } from "@playwright/test";
import {
  AUTH_FILE,
  SKIP_NO_CREDENTIALS,
  SKIP_NO_SUPABASE,
  hasCredentials,
  hasSupabaseEnv,
} from "./env";
import { bookCard, deleteBooksTitled } from "./helpers";

test.use({ storageState: hasCredentials() ? AUTH_FILE : undefined });
test.skip(!hasSupabaseEnv(), SKIP_NO_SUPABASE);
test.skip(!hasCredentials(), SKIP_NO_CREDENTIALS);

test.describe("biblioteca (flujo principal)", () => {
  let title = "";

  test.beforeEach(() => {
    title = `E2E Libro ${Date.now()}`;
  });

  test.afterEach(async ({ page }) => {
    await deleteBooksTitled(page, title);
  });

  test("añadir, cambiar de estado, valorar, filtrar, buscar y eliminar un libro", async ({
    page,
  }) => {
    await page.goto("/libros");
    await expect(page.getByRole("heading", { level: 1, name: "Mi estantería" })).toBeVisible();

    // Add
    await page.getByLabel("Título", { exact: true }).fill(title);
    await page.getByLabel("Autor", { exact: true }).fill("Autora de Pruebas");
    await page.getByRole("button", { name: "Añadir libro" }).click();
    const card = bookCard(page, title);
    await expect(card).toBeVisible();
    await expect(card.getByRole("button", { name: "Pendiente" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Pendiente -> Leyendo -> Leído
    await card.getByRole("button", { name: "Leyendo" }).click();
    await expect(card.getByRole("button", { name: "Leyendo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await card.getByRole("button", { name: "Leído" }).click();
    await expect(card.getByRole("button", { name: "Leído" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Rate 4 stars
    await card.getByRole("button", { name: "4 estrellas" }).click();
    await expect(card.getByRole("button", { name: "4 estrellas" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Filter by Leído + search by title
    await page
      .getByRole("navigation", { name: "Filtrar por estado" })
      .getByRole("link", { name: "Leído" })
      .click();
    await expect(page).toHaveURL(/estado=read/);
    await page.getByRole("searchbox", { name: "Buscar por título o autor" }).fill(title);
    await page.getByRole("button", { name: "Buscar" }).click();
    await expect(page).toHaveURL(/q=/);
    await expect(bookCard(page, title)).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(1);

    // Delete with inline confirmation
    await bookCard(page, title)
      .getByRole("button", { name: `Eliminar ${title}` })
      .click();
    await expect(page.getByText("¿Seguro?")).toBeVisible();
    await bookCard(page, title).getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(bookCard(page, title)).toHaveCount(0);
  });
});
