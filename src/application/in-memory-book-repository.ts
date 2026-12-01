import type { Book, NewBook } from "@/domain";
import type { BookRepository } from "./book-repository";
import type { Clock } from "./clock";

/** Test double for `BookRepository`. Never used in production. */
export class InMemoryBookRepository implements BookRepository {
  private readonly books = new Map<string, Book>();

  constructor(
    private readonly clock: Clock,
    initialBooks: readonly Book[] = [],
  ) {
    initialBooks.forEach((book) => this.books.set(book.id, book));
  }

  async list(): Promise<Book[]> {
    return [...this.books.values()];
  }

  async findById(id: string): Promise<Book | null> {
    return this.books.get(id) ?? null;
  }

  async create(data: NewBook): Promise<Book> {
    const book: Book = {
      ...data,
      id: crypto.randomUUID(),
      status: "pending",
      rating: null,
      createdAt: this.clock.now(),
      finishedAt: null,
    };
    this.books.set(book.id, book);
    return book;
  }

  async update(book: Book): Promise<Book> {
    if (!this.books.has(book.id)) throw new Error(`Book ${book.id} does not exist`);
    this.books.set(book.id, book);
    return book;
  }

  async remove(id: string): Promise<void> {
    this.books.delete(id);
  }
}
