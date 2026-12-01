import { describe, expect, it, vi } from "vitest";

const getUser = vi.fn();
vi.mock("./server", () => ({ createSupabaseServerClient: async () => ({ auth: { getUser } }) }));

import { getCurrentUser } from "./current-user";

describe("getCurrentUser", () => {
  it("returns the verified user", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    await expect(getCurrentUser()).resolves.toEqual({ id: "u1" });
  });

  it("returns null without a session", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    await expect(getCurrentUser()).resolves.toBeNull();
  });
});
