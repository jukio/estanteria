import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeBook } from "@/test/builders";
import { BookCard, type BookActions } from "./book-card";

const makeActions = (overrides: Partial<BookActions> = {}): BookActions => ({
  changeStatus: vi.fn(async () => ({ ok: true as const })),
  rate: vi.fn(async () => ({ ok: true as const })),
  remove: vi.fn(async () => ({ ok: true as const })),
  ...overrides,
});

describe("BookCard", () => {
  it("only offers rating and the finish date for read books", () => {
    const { rerender } = render(<BookCard book={makeBook()} actions={makeActions()} />);
    expect(screen.queryByRole("group", { name: /Valoración/ })).not.toBeInTheDocument();

    rerender(
      <BookCard
        book={makeBook({ status: "read", rating: 4, finishedAt: new Date("2026-03-14T12:00:00Z") })}
        actions={makeActions()}
      />,
    );
    expect(screen.getByRole("group", { name: /Valoración/ })).toBeInTheDocument();
    expect(screen.getByText("Terminado el 14 de marzo de 2026")).toBeInTheDocument();
  });

  it("changes the status through the action", async () => {
    const actions = makeActions();
    const book = makeBook();
    render(<BookCard book={book} actions={actions} />);
    await userEvent.click(screen.getByRole("button", { name: "Leyendo" }));
    expect(actions.changeStatus).toHaveBeenCalledWith(book.id, "reading");
  });

  it("rates the book through the action", async () => {
    const actions = makeActions();
    const book = makeBook({ status: "read", finishedAt: new Date("2026-03-14T12:00:00Z") });
    render(<BookCard book={book} actions={actions} />);
    await userEvent.click(screen.getByRole("button", { name: "5 estrellas" }));
    expect(actions.rate).toHaveBeenCalledWith(book.id, 5);
  });

  it("asks for confirmation inline before deleting, and can be cancelled", async () => {
    const actions = makeActions();
    const book = makeBook();
    render(<BookCard book={book} actions={actions} />);

    await userEvent.click(screen.getByRole("button", { name: `Eliminar ${book.title}` }));
    expect(actions.remove).not.toHaveBeenCalled();
    expect(screen.getByText("¿Seguro?")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByText("¿Seguro?")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: `Eliminar ${book.title}` }));
    await userEvent.click(screen.getByRole("button", { name: "Sí, eliminar" }));
    expect(actions.remove).toHaveBeenCalledWith(book.id);
  });

  it("announces a failed action", async () => {
    const actions = makeActions({
      changeStatus: vi.fn(async () => ({
        ok: false as const,
        message: "No hemos encontrado ese libro.",
      })),
    });
    render(<BookCard book={makeBook()} actions={actions} />);
    await userEvent.click(screen.getByRole("button", { name: "Leído" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No hemos encontrado ese libro.");
  });

  it("disables the controls while an action is pending", async () => {
    let finish: () => void = () => {};
    const actions = makeActions({
      changeStatus: () =>
        new Promise((resolve) => {
          finish = () => resolve({ ok: true });
        }),
    });
    render(<BookCard book={makeBook()} actions={actions} />);
    await userEvent.click(screen.getByRole("button", { name: "Leyendo" }));
    expect(await screen.findByRole("button", { name: "Leído" })).toBeDisabled();
    finish();
    // findByRole resolves at once with the (still disabled) element: wait for the state change itself.
    await waitFor(() => expect(screen.getByRole("button", { name: "Leído" })).toBeEnabled());
  });
});
