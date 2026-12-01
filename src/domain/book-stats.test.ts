import { describe, expect, it } from "vitest";
import { makeBook } from "@/test/builders";
import { computeStats } from "./book-stats";

const now = new Date("2026-06-15T12:00:00Z");

describe("computeStats", () => {
  it("returns zeros and no average for an empty library", () => {
    expect(computeStats([], now)).toEqual({
      total: 0,
      byStatus: { pending: 0, reading: 0, read: 0 },
      averageRating: null,
      readThisYear: 0,
    });
  });

  it("counts books by status", () => {
    const books = [
      makeBook({ status: "pending" }),
      makeBook({ status: "pending" }),
      makeBook({ status: "reading" }),
      makeBook({ status: "read" }),
    ];

    const stats = computeStats(books, now);

    expect(stats.total).toBe(4);
    expect(stats.byStatus).toEqual({ pending: 2, reading: 1, read: 1 });
  });

  it("averages only rated books, rounded to one decimal", () => {
    const books = [
      makeBook({ status: "read", rating: 5 }),
      makeBook({ status: "read", rating: 4 }),
      makeBook({ status: "read", rating: 4 }),
      makeBook({ status: "read", rating: null }),
    ];

    expect(computeStats(books, now).averageRating).toBe(4.3);
  });

  it("counts only books finished in the current year", () => {
    const books = [
      makeBook({ status: "read", finishedAt: new Date("2026-01-02T00:00:00Z") }),
      makeBook({ status: "read", finishedAt: new Date("2024-06-01T00:00:00Z") }),
      makeBook({ status: "reading", finishedAt: null }),
    ];

    expect(computeStats(books, now).readThisYear).toBe(1);
  });

  it("uses the Europe/Madrid calendar year at year boundaries", () => {
    const alreadyThisYearInMadrid = makeBook({
      status: "read",
      finishedAt: new Date("2025-12-31T23:30:00Z"),
    });
    const alreadyNextYearInMadrid = makeBook({
      status: "read",
      finishedAt: new Date("2026-12-31T23:30:00Z"),
    });

    expect(computeStats([alreadyThisYearInMadrid], now).readThisYear).toBe(1);
    expect(computeStats([alreadyNextYearInMadrid], now).readThisYear).toBe(0);
  });
});
