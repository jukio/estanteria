import { DomainError } from "./errors";
import { ratingSchema } from "./book-schemas";
import type { BookStatus } from "./book-status";

export type Book = {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  rating: number | null;
  notes: string | null;
  createdAt: Date;
  finishedAt: Date | null;
};

/** Moves a book to another status keeping `finishedAt` and `rating` consistent with it. */
export function changeStatus(book: Book, status: BookStatus, now: Date): Book {
  if (book.status === status) return book;
  if (status === "read") return { ...book, status, finishedAt: now };
  if (book.status === "read") return { ...book, status, finishedAt: null, rating: null };
  return { ...book, status };
}

/** Only finished books can be rated, from 1 to 5. */
export function rateBook(book: Book, rating: number): Book {
  if (book.status !== "read") {
    throw new DomainError(
      "rating_requires_read",
      "Solo puedes valorar los libros que ya has leído.",
    );
  }
  const parsed = ratingSchema.safeParse(rating);
  if (!parsed.success) {
    throw new DomainError("invalid_rating", parsed.error.issues[0].message);
  }
  return { ...book, rating: parsed.data };
}

/** Newest first. Returns a new array. */
export function sortBooks(books: readonly Book[]): Book[] {
  return [...books].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
