import { describe, expect, it } from "vitest";
import { makeBook } from "@/test/builders";
import { toBook, toRowUpdate } from "./book-mapper";

const row = {
  id: "6f1c1a0e-5a3b-4c55-9d52-0d1c7a1b2c3d",
  title: "Dune",
  author: "Frank Herbert",
  status: "read",
  rating: 5,
  notes: null,
  created_at: "2026-01-01T10:00:00.123456+00:00",
  finished_at: "2026-02-01T09:30:00+00:00",
};

describe("toBook", () => {
  it("maps snake_case rows with ISO strings to a domain Book", () => {
    expect(toBook(row)).toEqual({
      id: row.id,
      title: "Dune",
      author: "Frank Herbert",
      status: "read",
      rating: 5,
      notes: null,
      createdAt: new Date("2026-01-01T10:00:00.123Z"),
      finishedAt: new Date("2026-02-01T09:30:00Z"),
    });
  });

  it("keeps a null finished_at as null", () => {
    expect(
      toBook({ ...row, status: "pending", rating: null, finished_at: null }).finishedAt,
    ).toBeNull();
  });

  it.each([
    ["an unknown status", { ...row, status: "abandoned" }],
    ["a malformed date", { ...row, created_at: "yesterday" }],
    ["a non-object", null],
  ])("rejects %s", (_label, invalid) => {
    expect(() => toBook(invalid)).toThrow();
  });
});

describe("toRowUpdate", () => {
  it("serialises dates as ISO strings and never includes identity columns", () => {
    const update = toRowUpdate(
      makeBook({ status: "read", rating: 4, finishedAt: new Date("2026-02-01T09:30:00Z") }),
    );
    expect(update.finished_at).toBe("2026-02-01T09:30:00.000Z");
    expect(update).not.toHaveProperty("id");
    expect(update).not.toHaveProperty("created_at");
  });

  it("writes null when there is no finish date", () => {
    expect(toRowUpdate(makeBook()).finished_at).toBeNull();
  });
});
