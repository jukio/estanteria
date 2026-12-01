import { beforeEach, describe, expect, it } from "vitest";
import type { Book } from "@/domain";
import { makeBook } from "@/test/builders";
import type { BookRepository } from "./book-repository";
import { addBook, changeBookStatus, deleteBook, getLibrary, rateBook } from "./book-use-cases";
import { fixedClock } from "./clock";
import { InMemoryBookRepository } from "./in-memory-book-repository";
import type { Result } from "./result";

const now = new Date("2026-06-15T12:00:00Z");
const clock = fixedClock(now);

const unwrap = <T>(result: Result<T>): T => {
  if (!result.ok) throw new Error(`Expected ok but got ${result.error.code}`);
  return result.value;
};

const failingRepository = (): BookRepository => {
  const boom = () => Promise.reject(new Error("connection refused: db.internal:5432"));
  return { list: boom, findById: boom, create: boom, update: boom, remove: boom };
};

let repo: InMemoryBookRepository;

describe("addBook", () => {
  beforeEach(() => {
    repo = new InMemoryBookRepository(clock);
  });

  it("creates a book from valid raw input", async () => {
    const book = unwrap(await addBook(repo, { title: " Dune ", author: "Herbert", notes: "" }));

    expect(book).toMatchObject({
      title: "Dune",
      author: "Herbert",
      notes: null,
      status: "pending",
    });
    expect(await repo.list()).toHaveLength(1);
  });

  it("returns field errors for invalid input without persisting", async () => {
    const result = await addBook(repo, { title: "", author: "Herbert" });

    expect(result).toMatchObject({
      ok: false,
      error: { code: "validation", fieldErrors: { title: ["Escribe el título."] } },
    });
    expect(await repo.list()).toEqual([]);
  });

  it("rejects input that is not an object", async () => {
    expect(await addBook(repo, null)).toMatchObject({ ok: false, error: { code: "validation" } });
  });

  it("hides repository failures", async () => {
    const result = await addBook(failingRepository(), { title: "Dune", author: "Herbert" });

    expect(result).toMatchObject({ ok: false, error: { code: "unexpected" } });
  });
});

describe("changeBookStatus", () => {
  it("applies the domain rule using the injected clock", async () => {
    const book = makeBook({ status: "reading" });
    repo = new InMemoryBookRepository(clock, [book]);

    const updated = unwrap(await changeBookStatus(repo, clock, book.id, "read"));

    expect(updated).toMatchObject({ status: "read", finishedAt: now });
    expect(await repo.findById(book.id)).toEqual(updated);
  });

  it("clears finishedAt and rating when a book leaves read, and persists it", async () => {
    const book = makeBook({ status: "read", rating: 4, finishedAt: now });
    repo = new InMemoryBookRepository(clock, [book]);

    const updated = unwrap(await changeBookStatus(repo, clock, book.id, "reading"));

    expect(updated).toMatchObject({ status: "reading", finishedAt: null, rating: null });
    expect(await repo.findById(book.id)).toEqual(updated);
  });

  it("reports an unknown book as not found", async () => {
    repo = new InMemoryBookRepository(clock);

    expect(await changeBookStatus(repo, clock, "missing", "read")).toMatchObject({
      ok: false,
      error: { code: "not_found", message: "No hemos encontrado ese libro." },
    });
  });

  it("hides repository failures", async () => {
    expect(await changeBookStatus(failingRepository(), clock, "x", "read")).toMatchObject({
      ok: false,
      error: { code: "unexpected" },
    });
  });
});

describe("rateBook", () => {
  it("rates a read book", async () => {
    const book = makeBook({ status: "read", finishedAt: now });
    repo = new InMemoryBookRepository(clock, [book]);

    expect(unwrap(await rateBook(repo, book.id, 5)).rating).toBe(5);
  });

  it("turns domain violations into domain errors with a Spanish message", async () => {
    const book = makeBook({ status: "pending" });
    repo = new InMemoryBookRepository(clock, [book]);

    expect(await rateBook(repo, book.id, 5)).toEqual({
      ok: false,
      error: { code: "domain", message: "Solo puedes valorar los libros que ya has leído." },
    });
  });

  it.each([0, 2.5, 9])("rejects the invalid rating %s", async (rating) => {
    const book: Book = makeBook({ status: "read", finishedAt: now });
    repo = new InMemoryBookRepository(clock, [book]);

    expect(await rateBook(repo, book.id, rating)).toMatchObject({
      ok: false,
      error: { code: "domain" },
    });
  });

  it("reports an unknown book as not found", async () => {
    expect(await rateBook(new InMemoryBookRepository(clock), "missing", 3)).toMatchObject({
      ok: false,
      error: { code: "not_found" },
    });
  });
});

describe("deleteBook", () => {
  it("removes the book", async () => {
    const book = makeBook();
    repo = new InMemoryBookRepository(clock, [book]);

    expect(await deleteBook(repo, book.id)).toEqual({ ok: true, value: undefined });
    expect(await repo.list()).toEqual([]);
  });

  it("reports an unknown book as not found", async () => {
    expect(await deleteBook(new InMemoryBookRepository(clock), "missing")).toMatchObject({
      ok: false,
      error: { code: "not_found" },
    });
  });

  it("hides repository failures", async () => {
    expect(await deleteBook(failingRepository(), "x")).toMatchObject({
      ok: false,
      error: { code: "unexpected" },
    });
  });
});

describe("getLibrary", () => {
  it("returns filtered books newest first with stats computed over all books", async () => {
    const older = makeBook({ id: "a", title: "Dune", status: "read", rating: 4, finishedAt: now });
    const newer = makeBook({ id: "b", title: "Emma", createdAt: new Date("2026-03-01T10:00:00Z") });
    const library = unwrap(
      await getLibrary(new InMemoryBookRepository(clock, [older, newer]), clock, {
        status: "read",
      }),
    );
    expect(library.books.map((book) => book.id)).toEqual(["a"]);
    expect(library.stats.total).toBe(2);
    expect(library.stats.averageRating).toBe(4);
  });

  it("hides repository errors", async () => {
    const result = await getLibrary(failingRepository(), clock);
    expect(result).toMatchObject({ ok: false, error: { code: "unexpected" } });
  });
});

describe("getLibrary ordering, filtering and stats", () => {
  const oldPending = makeBook({
    id: "1",
    title: "Dune",
    createdAt: new Date("2026-01-01T00:00:00Z"),
  });
  const newRead = makeBook({
    id: "2",
    title: "Ficciones",
    status: "read",
    rating: 4,
    finishedAt: new Date("2026-02-01T00:00:00Z"),
    createdAt: new Date("2026-03-01T00:00:00Z"),
  });

  beforeEach(() => {
    repo = new InMemoryBookRepository(clock, [oldPending, newRead]);
  });

  it("returns books newest first", async () => {
    expect(unwrap(await getLibrary(repo, clock)).books.map((book) => book.id)).toEqual(["2", "1"]);
  });

  it("applies the filter by status and by text", async () => {
    expect(unwrap(await getLibrary(repo, clock, { status: "pending" })).books).toEqual([
      oldPending,
    ]);
    expect(unwrap(await getLibrary(repo, clock, { query: "ficc" })).books).toEqual([newRead]);
  });

  it("computes stats with the injected clock over all books", async () => {
    expect(unwrap(await getLibrary(repo, clock, { status: "pending" })).stats).toEqual({
      total: 2,
      byStatus: { pending: 1, reading: 0, read: 1 },
      averageRating: 4,
      readThisYear: 1,
    });
  });

  it("hides repository failures behind a generic message", async () => {
    expect(await getLibrary(failingRepository(), clock)).toEqual({
      ok: false,
      error: {
        code: "unexpected",
        message: "Algo ha salido mal. Inténtalo de nuevo en unos minutos.",
      },
    });
  });
});
