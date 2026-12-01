import { describe, expect, it } from "vitest";
import { makeBook } from "@/test/builders";
import { changeStatus, rateBook, sortBooks } from "./book";
import { DomainError } from "./errors";

const now = new Date("2026-06-15T12:00:00Z");

describe("changeStatus", () => {
  it("sets finishedAt when a book becomes read", () => {
    const result = changeStatus(makeBook({ status: "reading" }), "read", now);

    expect(result).toMatchObject({ status: "read", finishedAt: now });
  });

  it("clears finishedAt and rating when a book leaves read", () => {
    const book = makeBook({ status: "read", rating: 4, finishedAt: now });

    const result = changeStatus(book, "reading", new Date("2026-07-01T00:00:00Z"));

    expect(result).toMatchObject({ status: "reading", rating: null, finishedAt: null });
  });

  it("only changes the status between pending and reading", () => {
    const result = changeStatus(makeBook({ status: "pending" }), "reading", now);

    expect(result).toEqual(makeBook({ status: "reading" }));
  });

  it("returns the same book when the status does not change", () => {
    const book = makeBook({ status: "read", rating: 5, finishedAt: now });

    expect(changeStatus(book, "read", new Date("2027-01-01T00:00:00Z"))).toBe(book);
  });

  it("does not mutate the original book", () => {
    const book = makeBook({ status: "pending" });

    changeStatus(book, "read", now);

    expect(book.status).toBe("pending");
  });
});

describe("rateBook", () => {
  it("rates a read book", () => {
    expect(rateBook(makeBook({ status: "read" }), 4).rating).toBe(4);
  });

  it.each(["pending", "reading"] as const)("rejects rating a %s book", (status) => {
    expect(() => rateBook(makeBook({ status }), 3)).toThrow(
      expect.objectContaining({ code: "rating_requires_read" }),
    );
  });

  it.each([0, 6, 2.5, Number.NaN])("rejects the invalid rating %s", (rating) => {
    const attempt = () => rateBook(makeBook({ status: "read" }), rating);

    expect(attempt).toThrow(DomainError);
    expect(attempt).toThrow(expect.objectContaining({ code: "invalid_rating" }));
  });

  it("accepts the range limits", () => {
    const book = makeBook({ status: "read" });

    expect([rateBook(book, 1).rating, rateBook(book, 5).rating]).toEqual([1, 5]);
  });
});

describe("sortBooks", () => {
  const oldest = makeBook({ id: "a", createdAt: new Date("2026-01-01T00:00:00Z") });
  const newest = makeBook({ id: "b", createdAt: new Date("2026-03-01T00:00:00Z") });
  const middle = makeBook({ id: "c", createdAt: new Date("2026-02-01T00:00:00Z") });

  it("orders books newest first", () => {
    expect(sortBooks([oldest, newest, middle]).map((book) => book.id)).toEqual(["b", "c", "a"]);
  });

  it("does not mutate the input and handles an empty list", () => {
    const input = [oldest, newest];

    sortBooks(input);

    expect(input).toEqual([oldest, newest]);
    expect(sortBooks([])).toEqual([]);
  });
});
