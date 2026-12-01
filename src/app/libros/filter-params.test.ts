import { describe, expect, it } from "vitest";
import { SEARCH_QUERY_MAX_LENGTH } from "@/domain";
import { parseFilter } from "./filter-params";

describe("parseFilter", () => {
  it("defaults to all statuses and an empty query", () => {
    expect(parseFilter({})).toEqual({ status: "all", query: "" });
  });

  it.each(["pending", "reading", "read"])("accepts the valid status %s", (estado) => {
    expect(parseFilter({ estado })).toEqual({ status: estado, query: "" });
  });

  it("falls back to all for an invalid status", () => {
    expect(parseFilter({ estado: "borrado'; --" })).toEqual({ status: "all", query: "" });
  });

  it("falls back to all for an empty status", () => {
    expect(parseFilter({ estado: "" }).status).toBe("all");
  });

  it("trims the query", () => {
    expect(parseFilter({ q: "  quijote  " }).query).toBe("quijote");
  });

  it("caps the query length", () => {
    const query = parseFilter({ q: "a".repeat(SEARCH_QUERY_MAX_LENGTH + 50) }).query;
    expect(query).toHaveLength(SEARCH_QUERY_MAX_LENGTH);
  });

  it("uses the first value when a param is repeated", () => {
    expect(parseFilter({ estado: ["read", "pending"], q: ["uno", "dos"] })).toEqual({
      status: "read",
      query: "uno",
    });
  });

  it("handles an empty array", () => {
    expect(parseFilter({ estado: [], q: [] })).toEqual({ status: "all", query: "" });
  });
});
