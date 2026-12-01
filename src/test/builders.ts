import type { Book } from "@/domain";

export const makeBook = (overrides: Partial<Book> = {}): Book => ({
  id: "6f1c1a0e-5a3b-4c55-9d52-0d1c7a1b2c3d",
  title: "Cien años de soledad",
  author: "Gabriel García Márquez",
  status: "pending",
  rating: null,
  notes: null,
  createdAt: new Date("2026-01-01T10:00:00Z"),
  finishedAt: null,
  ...overrides,
});
