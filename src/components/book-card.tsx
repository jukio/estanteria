"use client";

import { useState, useTransition } from "react";
import { APP_TIME_ZONE, type Book, type BookStatus } from "@/domain";
import { DeleteBookButton } from "./delete-book-button";
import type { ActionResult } from "./form-state";
import { RatingControl } from "./rating-control";
import { StatusControl } from "./status-control";
import { StatusPill } from "./status-pill";

export type BookActions = {
  changeStatus: (id: string, status: BookStatus) => Promise<ActionResult>;
  rate: (id: string, rating: number) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

const dateFormat = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: APP_TIME_ZONE });

export function BookCard({ book, actions }: { book: Book; actions: BookActions }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (operation: () => Promise<ActionResult>) => {
    setError(null);
    startTransition(async () => {
      const result = await operation();
      if (!result.ok) setError(result.message);
    });
  };

  return (
    <article
      aria-busy={pending}
      className={`animate-rise rounded-card border border-line bg-surface p-5 shadow-card transition-[box-shadow,opacity] duration-200 hover:shadow-lift ${
        pending ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-serif text-xl leading-snug font-semibold break-words">
            {book.title}
          </h3>
          <p className="mt-0.5 text-sm break-words text-ink-muted">{book.author}</p>
        </div>
        <StatusPill status={book.status} />
      </div>

      {book.notes && (
        <p className="mt-3 border-l-2 border-line-strong pl-3 text-sm break-words whitespace-pre-line text-ink-muted">
          {book.notes}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <StatusControl
          value={book.status}
          bookTitle={book.title}
          disabled={pending}
          onChange={(status) => run(() => actions.changeStatus(book.id, status))}
        />
        {book.status === "read" && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <RatingControl
              value={book.rating}
              bookTitle={book.title}
              disabled={pending}
              onChange={(rating) => run(() => actions.rate(book.id, rating))}
            />
            {book.finishedAt && (
              <span className="text-sm text-ink-muted">
                Terminado el {dateFormat.format(book.finishedAt)}
              </span>
            )}
          </div>
        )}
        <div className="ml-auto">
          <DeleteBookButton
            bookTitle={book.title}
            disabled={pending}
            onConfirm={() => run(() => actions.remove(book.id))}
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-control bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </article>
  );
}
