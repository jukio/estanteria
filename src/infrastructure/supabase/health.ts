import type { SupabaseClient } from "@supabase/supabase-js";

export type HealthReport = {
  httpStatus: 200 | 503;
  body: { status: "ok"; db: "up" } | { status: "degraded"; db: "down" };
};

/**
 * Runs a minimal real query against Postgres (count only, no rows). Without a session RLS returns
 * 0 rows, but the database is still hit, which is what keeps a Free Supabase project from pausing.
 * Failures are reported without any internal detail.
 */
export async function checkDatabase(supabase: SupabaseClient): Promise<HealthReport> {
  try {
    const { error } = await supabase.from("books").select("id", { count: "exact", head: true });
    if (!error) return { httpStatus: 200, body: { status: "ok", db: "up" } };
  } catch {
    // Fall through to the degraded report: details must not reach the response.
  }
  return { httpStatus: 503, body: { status: "degraded", db: "down" } };
}
