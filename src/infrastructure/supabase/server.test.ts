import { beforeEach, describe, expect, it, vi } from "vitest";

const setSpy = vi.hoisted(() => vi.fn());
// A plain throwing function (not a spy): Vitest 5 reports errors thrown by spies as test failures.
const writes = vi.hoisted(() => ({ fail: false }));
const store = {
  getAll: vi.fn(() => [{ name: "a", value: "1" }]),
  set: (...args: unknown[]) => {
    if (writes.fail) throw new Error("read-only");
    setSpy(...args);
  },
};
const connection = vi.hoisted(() => vi.fn(async () => undefined));
let adapter: {
  getAll: () => unknown;
  setAll: (c: { name: string; value: string; options?: object }[]) => void;
};

vi.mock("next/headers", () => ({ cookies: async () => store }));
vi.mock("next/server", () => ({ connection }));
vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn((_u: string, _k: string, o: { cookies: typeof adapter }) => {
    adapter = o.cookies;
    return { auth: {} };
  }),
}));
vi.mock("../env", () => ({ getSupabaseEnv: () => ({ url: "u", anonKey: "k" }) }));

import { createSupabaseServerClient } from "./server";

describe("createSupabaseServerClient", () => {
  beforeEach(() => {
    setSpy.mockReset();
    writes.fail = false;
  });

  it("opts into request-time rendering and reads the request cookies", async () => {
    await createSupabaseServerClient();

    expect(connection).toHaveBeenCalledTimes(1);
    expect(adapter.getAll()).toEqual([{ name: "a", value: "1" }]);
  });

  it("writes cookies through the store", async () => {
    await createSupabaseServerClient();

    adapter.setAll([{ name: "a", value: "2", options: { path: "/" } }]);

    expect(setSpy).toHaveBeenCalledWith("a", "2", { path: "/" });
  });

  it("ignores the error when cookies cannot be written (Server Components)", async () => {
    writes.fail = true;
    await createSupabaseServerClient();

    expect(() => adapter.setAll([{ name: "a", value: "2" }])).not.toThrow();
  });
});
