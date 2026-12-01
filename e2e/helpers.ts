import { expect, type Locator, type Page } from "@playwright/test";

export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

export async function expectLibraryLoaded(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/libros/);
  await expect(page.getByRole("heading", { level: 1, name: "Mi estantería" })).toBeVisible();
}

export const bookCard = (page: Page, title: string): Locator =>
  page.getByRole("article").filter({ has: page.getByRole("heading", { level: 3, name: title }) });

/**
 * Removes any leftover book with this exact (unique) title. Never touches other books.
 * The page streams its content, so it first waits for the result (a card or the empty state):
 * counting right after `goto` would see 0 cards and silently delete nothing.
 */
export async function deleteBooksTitled(page: Page, title: string): Promise<void> {
  await page.goto(`/libros?q=${encodeURIComponent(title)}`);
  const cards = bookCard(page, title);
  await expect(cards.first().or(page.getByText("No hay libros que coincidan."))).toBeVisible();
  for (let remaining = await cards.count(); remaining > 0; remaining--) {
    const card = cards.first();
    await card.getByRole("button", { name: `Eliminar ${title}` }).click();
    await card.getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(cards).toHaveCount(remaining - 1);
  }
}
