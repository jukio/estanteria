import type { SupabaseClient } from "@supabase/supabase-js";
import type { Book, NewBook } from "@/domain";
import type { BookRepository } from "@/application";
import { BOOK_COLUMNS, toBook, toRowUpdate } from "./book-mapper";

const TABLE = "books";

/**
 * Supabase adapter for the `BookRepository` port. Row Level Security scopes every query to the
 * signed-in user, so no `user_id` filter is needed here. Errors are thrown as-is: the use cases
 * turn them into generic user-facing messages.
 */
export class SupabaseBookRepository implements BookRepository {
  constructor(private readonly client: SupabaseClient) {}

  async list(): Promise<Book[]> {
    const { data, error } = await this.client
      .from(TABLE)
      .select(BOOK_COLUMNS)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data.map(toBook);
  }

  async findById(id: string): Promise<Book | null> {
    const { data, error } = await this.client
      .from(TABLE)
      .select(BOOK_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toBook(data) : null;
  }

  async create({ title, author, notes }: NewBook): Promise<Book> {
    const { data, error } = await this.client
      .from(TABLE)
      .insert({ title, author, notes })
      .select(BOOK_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    return toBook(data);
  }

  async update(book: Book): Promise<Book> {
    const { data, error } = await this.client
      .from(TABLE)
      .update(toRowUpdate(book))
      .eq("id", book.id)
      .select(BOOK_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    return toBook(data);
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.client.from(TABLE).delete().eq("id", id);
    if (error) throw new Error(error.message);
  }
}
