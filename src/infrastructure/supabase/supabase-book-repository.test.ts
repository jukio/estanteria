import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { makeBook } from "@/test/builders";
import { SupabaseBookRepository } from "./supabase-book-repository";

type Result = { data: unknown; error: { message: string } | null };

/** Minimal chainable stand-in for the PostgREST query builder: records calls, resolves `result`. */
function fakeClient(result: Result) {
  const calls: [string, unknown[]][] = [];
  const builder: object = new Proxy(
    {},
    {
      get: (_target, method: string) =>
        method === "then"
          ? (resolve: (value: Result) => void) => resolve(result)
          : (...args: unknown[]) => {
              calls.push([method, args]);
              return builder;
            },
    },
  );
  const client = {
    from: (table: string) => {
      calls.push(["from", [table]]);
      return builder;
    },
  } as unknown as SupabaseClient;
  return { repo: new SupabaseBookRepository(client), calls };
}

const row = {
  id: "6f1c1a0e-5a3b-4c55-9d52-0d1c7a1b2c3d",
  title: "Dune",
  author: "Frank Herbert",
  status: "pending",
  rating: null,
  notes: null,
  created_at: "2026-01-01T10:00:00+00:00",
  finished_at: null,
};
const failure: Result = { data: null, error: { message: "relation books does not exist" } };

describe("SupabaseBookRepository", () => {
  it("lists books newest first and maps rows to domain books", async () => {
    const { repo, calls } = fakeClient({ data: [row], error: null });
    const books = await repo.list();
    expect(books[0].title).toBe("Dune");
    expect(calls).toContainEqual(["order", ["created_at", { ascending: false }]]);
  });

  it("finds a book by id, or null when it does not exist", async () => {
    expect((await fakeClient({ data: row, error: null }).repo.findById(row.id))?.id).toBe(row.id);
    expect(await fakeClient({ data: null, error: null }).repo.findById(row.id)).toBeNull();
  });

  it("inserts only the user-provided fields", async () => {
    const { repo, calls } = fakeClient({ data: row, error: null });
    await repo.create({ title: "Dune", author: "Frank Herbert", notes: null });
    expect(calls).toContainEqual([
      "insert",
      [{ title: "Dune", author: "Frank Herbert", notes: null }],
    ]);
  });

  it("updates by id", async () => {
    const { repo, calls } = fakeClient({ data: row, error: null });
    await repo.update(makeBook({ id: row.id }));
    expect(calls).toContainEqual(["eq", ["id", row.id]]);
    expect(calls.some(([method]) => method === "update")).toBe(true);
  });

  it("deletes by id", async () => {
    const { repo, calls } = fakeClient({ data: null, error: null });
    await repo.remove(row.id);
    expect(calls).toContainEqual(["delete", []]);
    expect(calls).toContainEqual(["eq", ["id", row.id]]);
  });

  it("throws on Supabase errors so the use cases can hide them", async () => {
    const { repo } = fakeClient(failure);
    await expect(repo.list()).rejects.toThrow("relation books does not exist");
    await expect(repo.findById(row.id)).rejects.toThrow();
    await expect(repo.create({ title: "a", author: "b", notes: null })).rejects.toThrow();
    await expect(repo.update(makeBook())).rejects.toThrow();
    await expect(repo.remove(row.id)).rejects.toThrow();
  });
});
