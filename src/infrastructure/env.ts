import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url("debe ser una URL válida"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "no puede estar vacía"),
});

export type SupabaseEnv = { url: string; anonKey: string };

/**
 * Reads the public Supabase settings. Called lazily (when a client is created), never at import
 * time, so that `next build` works without credentials.
 */
export function getSupabaseEnv(): SupabaseEnv {
  // Next.js only inlines NEXT_PUBLIC_* when they are referenced literally.
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(
      `Configuración de Supabase incompleta (${problems}). Copia .env.example a .env.local y rellénalo.`,
    );
  }
  return {
    url: parsed.data.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: parsed.data.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}
