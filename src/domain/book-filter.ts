import type { Book } from "./book";
import type { BookStatus } from "./book-status";

export const SEARCH_QUERY_MAX_LENGTH = 100;

export type BookFilter = {
  status?: BookStatus | "all";
  query?: string;
};

/** Lowercases and strips diacritics so "García" and "garcia" compare equal. */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export function filterBooks(
  books: readonly Book[],
  { status = "all", query = "" }: BookFilter = {},
): Book[] {
  const needle = normalize(query);
  return books.filter(
    (book) =>
      (status === "all" || book.status === status) &&
      [book.title, book.author].some((field) => normalize(field).includes(needle)),
  );
}
