import Link from "next/link";
import type { Book } from "@/domain";
import { buttonStyles } from "./button-styles";
import { BookCard, type BookActions } from "./book-card";

type Props = { books: Book[]; hasAnyBooks: boolean; actions: BookActions };

export function BookList({ books, hasAnyBooks, actions }: Props) {
  if (!hasAnyBooks) {
    return (
      <EmptyState title="Aún no tienes libros.">
        Empieza añadiendo el que tienes en la mesilla.
      </EmptyState>
    );
  }

  if (books.length === 0) {
    return (
      <EmptyState title="No hay libros que coincidan.">
        Prueba con otra búsqueda o cambia el filtro.
        <Link
          href="/libros"
          className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-4" })}
        >
          Quitar filtros
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} actions={actions} />
        </li>
      ))}
    </ul>
  );
}

function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-12 text-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 48"
        className="mb-4 h-12 text-line-strong"
        fill="currentColor"
      >
        <rect x="6" y="10" width="9" height="34" rx="2" />
        <rect x="18" y="4" width="9" height="40" rx="2" />
        <rect x="30" y="14" width="9" height="30" rx="2" />
        <rect x="42" y="8" width="9" height="36" rx="2" transform="rotate(8 46 26)" />
      </svg>
      <p className="font-serif text-lg font-semibold">{title}</p>
      <div className="mt-1 flex flex-col items-center text-ink-muted">{children}</div>
    </div>
  );
}
