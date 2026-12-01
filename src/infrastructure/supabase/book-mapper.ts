import { z } from "zod";
import { statusSchema, type Book } from "@/domain";

const timestamp = z.iso.datetime({ offset: true }).transform((value) => new Date(value));

/** Shape of a `public.books` row as PostgREST returns it. Validated at the boundary. */
const bookRowSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  status: statusSchema,
  rating: z.number().int().nullable(),
  notes: z.string().nullable(),
  created_at: timestamp,
  finished_at: timestamp.nullable(),
});

export const BOOK_COLUMNS = "id, title, author, status, rating, notes, created_at, finished_at";

export function toBook(row: unknown): Book {
  const parsed = bookRowSchema.parse(row);
  return {
    id: parsed.id,
    title: parsed.title,
    author: parsed.author,
    status: parsed.status,
    rating: parsed.rating,
    notes: parsed.notes,
    createdAt: parsed.created_at,
    finishedAt: parsed.finished_at,
  };
}

/** Columns that may change on update (`id`, `user_id` and `created_at` never do). */
export function toRowUpdate(book: Book) {
  return {
    title: book.title,
    author: book.author,
    status: book.status,
    rating: book.rating,
    notes: book.notes,
    finished_at: book.finishedAt?.toISOString() ?? null,
  };
}
