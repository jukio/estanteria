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

/**
 * Client signed in as the e2e test user with the PUBLIC key (never the service key), so Row Level
 * Security applies exactly as in the app. Shared by the seed script and the e2e global teardown.
 */
export async function signInAsTestUser(): Promise<SupabaseClient> {
  const supabase = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    { auth: { persistSession: false } },
  );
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
