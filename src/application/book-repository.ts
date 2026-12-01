import type { Book, NewBook } from "@/domain";

export interface BookRepository {
  list(): Promise<Book[]>;
  findById(id: string): Promise<Book | null>;
  create(data: NewBook): Promise<Book>;
  update(book: Book): Promise<Book>;
  remove(id: string): Promise<void>;
}
