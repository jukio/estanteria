import type { Book } from "./book";
import { BOOK_STATUSES, type BookStatus } from "./book-status";

export const APP_TIME_ZONE = "Europe/Madrid";

export type BookStats = {
  total: number;
  byStatus: Record<BookStatus, number>;
  averageRating: number | null;
  readThisYear: number;
};

export function computeStats(books: readonly Book[], now: Date): BookStats {
  const byStatus = Object.fromEntries(
    BOOK_STATUSES.map((status) => [status, books.filter((book) => book.status === status).length]),
  ) as Record<BookStatus, number>;

  const ratings = books.flatMap((book) => (book.rating === null ? [] : [book.rating]));
  const averageRating =
    ratings.length === 0 ? null : roundToOneDecimal(sum(ratings) / ratings.length);

  const readThisYear = books.filter(
    (book) => book.finishedAt !== null && yearOf(book.finishedAt) === yearOf(now),
  ).length;

  return { total: books.length, byStatus, averageRating, readThisYear };
}

/** Calendar year as seen in the app's time zone, regardless of the server's. */
export const yearOf = (date: Date) =>
  Number(
    new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: APP_TIME_ZONE }).format(date),
  );

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const roundToOneDecimal = (value: number) => Math.round(value * 10) / 10;
