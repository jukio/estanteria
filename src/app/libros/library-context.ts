import { SupabaseBookRepository } from "@/infrastructure/supabase/supabase-book-repository";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

/** Verified user plus a repository scoped to them, or null when there is no valid session. */
export async function getLibraryContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { user, repo: new SupabaseBookRepository(supabase) };
}
