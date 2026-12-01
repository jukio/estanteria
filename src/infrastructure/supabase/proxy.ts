import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "../env";

const PRIVATE_PREFIX = "/libros";
const GUEST_ONLY_PATHS = ["/login", "/registro"];

/** Where an unauthenticated/authenticated visitor must be sent, or null to let them through. */
export function getAuthRedirect(pathname: string, isAuthenticated: boolean): string | null {
  const isPrivate = pathname === PRIVATE_PREFIX || pathname.startsWith(`${PRIVATE_PREFIX}/`);
  if (isPrivate && !isAuthenticated) return "/login";
  if (GUEST_ONLY_PATHS.includes(pathname) && isAuthenticated) return PRIVATE_PREFIX;
  return null;
}

/** Refreshes the Supabase session cookies and applies the route protection rules. */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // getUser() verifies the token with Supabase Auth; getSession() would trust the cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const target = getAuthRedirect(request.nextUrl.pathname, user !== null);
  if (!target) return response;

  const redirect = NextResponse.redirect(new URL(target, request.url));
  // Keep any refreshed session cookies on the redirect response.
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
