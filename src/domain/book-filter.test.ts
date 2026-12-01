import { describe, expect, it } from "vitest";
import { makeBook } from "@/test/builders";
import { filterBooks } from "./book-filter";

const dune = makeBook({ id: "1", title: "Dune", author: "Frank Herbert", status: "reading" });
const cien = makeBook({
  id: "2",
  title: "Cien años de soledad",
  author: "Gabriel García Márquez",
  status: "read",
});
const hobbit = makeBook({
  id: "3",
  title: "El Hobbit",
  author: "J. R. R. Tolkien",
  status: "pending",
});
const books = [dune, cien, hobbit];

const ids = (list: ReturnType<typeof filterBooks>) => list.map((book) => book.id);

describe("filterBooks", () => {
  it("returns everything without criteria", () => {
    expect(filterBooks(books)).toEqual(books);
    expect(filterBooks(books, { status: "all", query: "  " })).toEqual(books);
  });

  it("filters by status", () => {
    expect(ids(filterBooks(books, { status: "read" }))).toEqual(["2"]);
  });

  it("matches title or author ignoring case", () => {
    expect(ids(filterBooks(books, { query: "HOBBIT" }))).toEqual(["3"]);
    expect(ids(filterBooks(books, { query: "herbert" }))).toEqual(["1"]);
  });

  it("ignores accents in both directions", () => {
    expect(ids(filterBooks(books, { query: "garcia" }))).toEqual(["2"]);
    expect(ids(filterBooks(books, { query: "años" }))).toEqual(["2"]);
    expect(ids(filterBooks(books, { query: "anos" }))).toEqual(["2"]);
  });

  it("does not match a query spanning title and author", () => {
    expect(filterBooks(books, { query: "dune frank" })).toEqual([]);
  });

  it("combines status and query", () => {
    expect(filterBooks(books, { status: "pending", query: "dune" })).toEqual([]);
    expect(ids(filterBooks(books, { status: "reading", query: "dune" }))).toEqual(["1"]);
  });
});
