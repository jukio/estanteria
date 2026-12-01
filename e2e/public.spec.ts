import { expect, test } from "@playwright/test";
import { SKIP_NO_SUPABASE, hasSupabaseEnv } from "./env";

test.describe("páginas públicas", () => {
  test.skip(!hasSupabaseEnv(), SKIP_NO_SUPABASE);

  test("la portada muestra el mensaje principal y los accesos", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: "Cada libro, en su sitio." }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Crear cuenta" })).toBeVisible();
  });

  test("/libros sin sesión redirige a /login", async ({ page }) => {
    await page.goto("/libros");
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Te estábamos esperando" }),
    ).toBeVisible();
  });

  test("una contraseña incorrecta muestra un error comprensible", async ({ page }) => {
    // Needs a reachable Supabase project: with an unreachable one the app shows a generic error.
    await page.goto("/login");
    await page.getByLabel("Email").fill("nadie-e2e@example.com");
    await page.getByLabel("Contraseña").fill("contraseña-incorrecta-123");
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Email o contraseña incorrectos" }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page).toHaveURL(/\/login$/);
  });

  test("/api/health responde 200 con la base de datos activa", async ({ request }) => {
    const response = await request.get("/api/health");

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", db: "up" });
  });

  test("las respuestas incluyen las cabeceras de seguridad", async ({ request, baseURL }) => {
    const headers = (await request.get("/")).headers();

    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["permissions-policy"]).toBe("camera=(), microphone=(), geolocation=()");
    // HSTS is only sent by production builds; skip the check on a dev server over plain HTTP.
    if (baseURL?.startsWith("https://") || !process.env.E2E_BASE_URL) {
      expect(headers["strict-transport-security"]).toContain("max-age=");
    }
  });
});
