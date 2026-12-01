import { createClient, type SupabaseClient } from "@supabase/supabase-js";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Rely on variables already present in the environment.
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable ${name}.`);
  return value;
}

function publicClient(): SupabaseClient {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    { auth: { persistSession: false } },
  );
}

/**
 * Client signed in as the e2e test user with the PUBLIC key (never the service key), so Row Level
 * Security applies exactly as in the app. Shared by the seed script and the e2e global teardown.
 */
export async function signInAsTestUser(): Promise<SupabaseClient> {
  const supabase = publicClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: requireEnv("E2E_EMAIL"),
    password: requireEnv("E2E_PASSWORD"),
  });
  if (error) throw new Error("No se pudo iniciar sesión con E2E_EMAIL / E2E_PASSWORD.");
  return supabase;
}

/** Deletes every book whose title starts with the e2e prefix. Returns how many were removed. */
export async function deleteE2eBooks(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase.from("books").delete().like("title", "E2E%").select("id");
  if (error) throw new Error(`No se pudieron borrar los libros de e2e: ${error.message}`);
  return data.length;
}

export const DEFAULT_RLS_EMAIL = "rls@estanteria.dev";

/** Credentials of the second (throwaway) account used by the RLS test; null if no password is configured. */
export function rlsCredentials(): { email: string; password: string } | null {
  const password = process.env.E2E_RLS_PASSWORD;
  if (!password) return null;
  return { email: process.env.E2E_RLS_EMAIL || DEFAULT_RLS_EMAIL, password };
}

/** An anonymous client: only the public key, no session. */
export const anonymousClient = publicClient;

/**
 * Signs in the second account, creating it on first use (email confirmation is disabled on the project).
 * Idempotent: signs in if it exists, signs up otherwise. Returns the client and the user's id.
 */
export async function signInAsRlsUser(): Promise<{ client: SupabaseClient; userId: string }> {
  const credentials = rlsCredentials();
  if (!credentials) throw new Error("Falta E2E_RLS_PASSWORD.");
  const client = publicClient();
  const signedIn = await client.auth.signInWithPassword(credentials);
  if (signedIn.data.user) return { client, userId: signedIn.data.user.id };

  const signedUp = await client.auth.signUp(credentials);
  if (!signedUp.data.session || !signedUp.data.user) {
    throw new Error("No se pudo iniciar sesión ni crear la cuenta E2E_RLS_EMAIL.");
  }
  return { client, userId: signedUp.data.user.id };
}
