import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeBook } from "@/test/builders";
import { BookList } from "./book-list";

const actions = { changeStatus: vi.fn(), rate: vi.fn(), remove: vi.fn() };

describe("BookList", () => {
  it("invites the user to add their first book", () => {
    render(<BookList books={[]} hasAnyBooks={false} actions={actions} />);
    expect(screen.getByText("Aún no tienes libros.")).toBeInTheDocument();
    expect(screen.getByText(/el que tienes en la mesilla/)).toBeInTheDocument();
  });

  it("explains when a filter has no results and offers to clear it", () => {
    render(<BookList books={[]} hasAnyBooks actions={actions} />);
    expect(screen.getByText("No hay libros que coincidan.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quitar filtros" })).toHaveAttribute("href", "/libros");
  });

  it("renders one card per book", () => {
    render(
      <BookList
        books={[makeBook({ id: "a", title: "Dune" }), makeBook({ id: "b", title: "Emma" })]}
        hasAnyBooks
        actions={actions}
      />,
    );
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });
});
