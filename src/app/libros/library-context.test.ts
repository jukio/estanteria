import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupabaseBookRepository } from "@/infrastructure/supabase/supabase-book-repository";

const getUser = vi.hoisted(() => vi.fn());
vi.mock("@/infrastructure/supabase/server", () => ({
  createSupabaseServerClient: async () => ({ auth: { getUser } }),
}));

import { getLibraryContext } from "./library-context";

beforeEach(() => vi.clearAllMocks());

describe("getLibraryContext", () => {
  it("returns null without a verified user", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: "no session" } });
    expect(await getLibraryContext()).toBeNull();
  });

  it("returns the verified user and a Supabase-backed repository", async () => {
    getUser.mockResolvedValue({
      data: { user: { id: "u1", email: "ana@example.com" } },
      error: null,
    });
    const context = await getLibraryContext();
    expect(context?.user.email).toBe("ana@example.com");
    expect(context?.repo).toBeInstanceOf(SupabaseBookRepository);
  });
});
