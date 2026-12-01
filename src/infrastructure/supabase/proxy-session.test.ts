import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
let cookieAdapter: {
  getAll: () => { name: string; value: string }[];
  setAll: (
    cookies: { name: string; value: string; options?: object }[],
    headers: Record<string, string>,
  ) => void;
};

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(
    (_url: string, _key: string, options: { cookies: typeof cookieAdapter }) => {
      cookieAdapter = options.cookies;
      return { auth: { getUser } };
    },
  ),
}));
vi.mock("../env", () => ({
  getSupabaseEnv: () => ({ url: "https://example.supabase.co", anonKey: "public-key" }),
}));

import { updateSession } from "./proxy";

const request = (path: string) => new NextRequest(new URL(path, "https://app.test"));

describe("updateSession", () => {
  beforeEach(() => getUser.mockReset());

  it("redirects a visitor without a verified user away from /libros", async () => {
    getUser.mockResolvedValue({ data: { user: null } });

    const response = await updateSession(request("/libros"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://app.test/login");
  });

  it("redirects a signed-in user away from /login", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });

    const response = await updateSession(request("/login"));

    expect(response.headers.get("location")).toBe("https://app.test/libros");
  });

  it("lets the request through when no rule applies", async () => {
    getUser.mockResolvedValue({ data: { user: null } });

    const response = await updateSession(request("/"));

    expect(response.headers.get("location")).toBeNull();
    expect(response.status).toBe(200);
  });

  it("verifies the user with the Auth server and exposes the request cookies to supabase", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });

    const req = request("/libros");
    req.cookies.set("sb-token", "abc");
    await updateSession(req);

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(cookieAdapter.getAll()).toEqual([{ name: "sb-token", value: "abc" }]);
  });

  it("keeps refreshed session cookies and cache headers on the redirect", async () => {
    getUser.mockImplementation(async () => {
      cookieAdapter.setAll([{ name: "sb-token", value: "fresh", options: { path: "/" } }], {
        "Cache-Control": "private, no-store",
      });
      return { data: { user: null } };
    });

    const response = await updateSession(request("/libros"));

    expect(response.headers.get("location")).toBe("https://app.test/login");
    expect(response.cookies.get("sb-token")?.value).toBe("fresh");
  });
});
