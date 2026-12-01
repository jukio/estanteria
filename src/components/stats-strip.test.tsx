import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { computeStats } from "@/domain";
import { makeBook } from "@/test/builders";
import { StatsStrip } from "./stats-strip";

describe("StatsStrip", () => {
  it("shows a dash when there are no ratings", () => {
    render(<StatsStrip stats={computeStats([], new Date("2026-06-01"))} year={2026} />);
    expect(screen.getByText("Valoración media").nextSibling).toHaveTextContent("—");
  });

  it("shows totals and the average rating", () => {
    const books = [
      makeBook({ id: "a", status: "read", rating: 4, finishedAt: new Date("2026-02-01") }),
      makeBook({ id: "b", status: "reading" }),
    ];
    render(<StatsStrip stats={computeStats(books, new Date("2026-06-01"))} year={2026} />);
    expect(screen.getByText("Total").nextSibling).toHaveTextContent("2");
    expect(screen.getByText("Valoración media").nextSibling).toHaveTextContent("★ 4,0");
    expect(screen.getByText("Leídos en 2026").nextSibling).toHaveTextContent("1");
  });
});
