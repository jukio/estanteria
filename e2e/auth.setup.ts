import { test as setup } from "@playwright/test";
import {
  AUTH_FILE,
  SKIP_NO_CREDENTIALS,
  SKIP_NO_SUPABASE,
  hasCredentials,
  hasSupabaseEnv,
} from "./env";
import { expectLibraryLoaded, login } from "./helpers";

setup("iniciar sesión y guardar la sesión", async ({ page }) => {
  setup.skip(!hasSupabaseEnv(), SKIP_NO_SUPABASE);
  setup.skip(!hasCredentials(), SKIP_NO_CREDENTIALS);

  await login(page, process.env.E2E_EMAIL!, process.env.E2E_PASSWORD!);
  await expectLibraryLoaded(page);
  await page.context().storageState({ path: AUTH_FILE });
});
