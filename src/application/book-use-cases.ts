import {
  computeStats,
  changeStatus,
  DomainError,
  filterBooks,
  newBookSchema,
  rateBook as applyRating,
  sortBooks,
  type Book,
  type BookFilter,
  type BookStats,
  type BookStatus,
} from "@/domain";
import { z } from "zod";
import type { BookRepository } from "./book-repository";
import type { Clock } from "./clock";
import { fail, ok, type Result } from "./result";

const UNEXPECTED_MESSAGE = "Algo ha salido mal. Inténtalo de nuevo en unos minutos.";
const NOT_FOUND_MESSAGE = "No hemos encontrado ese libro.";

/** Runs a use case translating thrown errors into a `Result`, without leaking internals. */
async function guard<T>(operation: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof DomainError) return fail("domain", error.message);
    return fail("unexpected", UNEXPECTED_MESSAGE);
  }
}

/** Loads a book, applies `transform` and persists the outcome. */
const updateBook = (repo: BookRepository, id: string, transform: (book: Book) => Book) =>
  guard(async () => {
    const book = await repo.findById(id);
    if (!book) return fail("not_found", NOT_FOUND_MESSAGE);
    return ok(await repo.update(transform(book)));
  });

export const addBook = (repo: BookRepository, rawInput: unknown) =>
  guard(async () => {
    const parsed = newBookSchema.safeParse(rawInput);
    if (!parsed.success) {
      return fail(
        "validation",
        "Revisa los datos del libro.",
        z.flattenError(parsed.error).fieldErrors,
      );
    }
    return ok(await repo.create(parsed.data));
  });

export const changeBookStatus = (
  repo: BookRepository,
  clock: Clock,
  id: string,
  status: BookStatus,
) => updateBook(repo, id, (book) => changeStatus(book, status, clock.now()));

export const rateBook = (repo: BookRepository, id: string, rating: number) =>
  updateBook(repo, id, (book) => applyRating(book, rating));

export const deleteBook = (repo: BookRepository, id: string) =>
  guard(async () => {
    if (!(await repo.findById(id))) return fail("not_found", NOT_FOUND_MESSAGE);
    await repo.remove(id);
    return ok(undefined);
  });

export type Library = { books: Book[]; stats: BookStats };

/** Everything the library screen needs from a single read: filtered books plus global stats. */
export const getLibrary = (
  repo: BookRepository,
  clock: Clock,
  filter: BookFilter = {},
): Promise<Result<Library>> =>
  guard(async () => {
    const all = await repo.list();
    return ok({
      books: sortBooks(filterBooks(all, filter)),
      stats: computeStats(all, clock.now()),
    });
  });
