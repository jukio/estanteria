import { beforeEach, describe, expect, it, vi } from "vitest";

const createClient = vi.hoisted(() => vi.fn());
const checkDatabase = vi.hoisted(() => vi.fn());
vi.mock("@/infrastructure/supabase/server", () => ({ createSupabaseServerClient: createClient }));
vi.mock("@/infrastructure/supabase/health", () => ({ checkDatabase }));

import { GET } from "./route";

describe("GET /api/health", () => {
  beforeEach(() => {
    createClient.mockReset().mockResolvedValue({});
    checkDatabase.mockReset();
  });

  it("returns the database report, uncached", async () => {
    checkDatabase.mockResolvedValue({ httpStatus: 200, body: { status: "ok", db: "up" } });

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", db: "up" });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("answers 503 without internal details when anything throws", async () => {
    createClient.mockRejectedValue(new Error("Falta NEXT_PUBLIC_SUPABASE_URL secret-host"));

    const response = await GET();
    const text = await response.text();

    expect(response.status).toBe(503);
    expect(JSON.parse(text)).toEqual({ status: "degraded", db: "down" });
    expect(text).not.toContain("secret-host");
  });
});
