import { createSupabaseServerClient } from "./server";

/** The verified user for this request (via Auth server), or null. */
export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
