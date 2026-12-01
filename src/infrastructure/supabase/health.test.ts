import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { checkDatabase } from "./health";

function clientReturning(result: Promise<{ error: { message: string } | null }>) {
  const select = vi.fn(() => result);
  const from = vi.fn(() => ({ select }));
  return { client: { from } as unknown as SupabaseClient, from, select };
}

describe("checkDatabase", () => {
  it("queries books with a head count and reports ok", async () => {
    const { client, from, select } = clientReturning(Promise.resolve({ error: null }));

    await expect(checkDatabase(client)).resolves.toEqual({
      httpStatus: 200,
      body: { status: "ok", db: "up" },
    });
    expect(from).toHaveBeenCalledWith("books");
    expect(select).toHaveBeenCalledWith("id", { count: "exact", head: true });
  });

  it("reports degraded without leaking the database error", async () => {
    const { client } = clientReturning(
      Promise.resolve({ error: { message: 'relation "public.books" does not exist' } }),
    );

    const report = await checkDatabase(client);

    expect(report.httpStatus).toBe(503);
    expect(report.body).toEqual({ status: "degraded", db: "down" });
    expect(JSON.stringify(report)).not.toContain("relation");
  });

  it("reports degraded when the request itself throws", async () => {
    const { client } = clientReturning(Promise.reject(new Error("connect ECONNREFUSED 10.0.0.1")));

    const report = await checkDatabase(client);

    expect(report.httpStatus).toBe(503);
    expect(JSON.stringify(report)).not.toContain("ECONNREFUSED");
  });
});
