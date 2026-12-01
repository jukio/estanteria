import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getSupabaseEnv } from "../env";

/** Server-side client bound to the request cookies. Use inside Server Components and Actions. */
export async function createSupabaseServerClient() {
  // Reading cookies first opts the caller into dynamic rendering before env is validated.
  const cookieStore = await cookies();
  // supabase-js starts restoring the session (and reads Date.now()) as soon as the client exists.
  // Under cacheComponents that is only allowed once the render is explicitly request-time.
  await connection();
  const { url, anonKey } = getSupabaseEnv();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies; src/proxy.ts refreshes the session instead.
        }
      },
    },
  });
}
