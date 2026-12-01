/** Where the authenticated session is stored by the setup project (git-ignored). */
export const AUTH_FILE = "e2e/.auth/user.json";

/** The app cannot render any route (the proxy runs on all of them) without Supabase settings. */
export const hasSupabaseEnv = (): boolean =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const hasCredentials = (): boolean =>
  Boolean(process.env.E2E_EMAIL && process.env.E2E_PASSWORD);

export const SKIP_NO_SUPABASE =
  "Faltan NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY: la app no puede arrancar sin Supabase.";

export const SKIP_NO_CREDENTIALS =
  "Faltan E2E_EMAIL / E2E_PASSWORD: se omiten los tests que requieren sesión.";

export const canRunAuthenticated = (): boolean => hasSupabaseEnv() && hasCredentials();

export const SKIP_NO_RLS_CREDENTIALS =
  "Falta E2E_RLS_PASSWORD: sin la contraseña del segundo usuario no se puede probar el aislamiento entre usuarios.";
