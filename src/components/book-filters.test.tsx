import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BookFilters } from "./book-filters";

describe("BookFilters", () => {
  it("marks the active status tab and links keep the search query", () => {
    render(<BookFilters status="reading" query="dune" />);
    expect(screen.getByRole("link", { name: "Leyendo" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Leído" })).toHaveAttribute(
      "href",
      "/libros?estado=read&q=dune",
    );
    expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute("href", "/libros?q=dune");
  });

  it("prefills the search box and carries the status in a hidden field", () => {
    const { container } = render(<BookFilters status="read" query="García" />);
    expect(screen.getByRole("searchbox", { name: "Buscar por título o autor" })).toHaveValue(
      "García",
    );
    expect(container.querySelector('input[name="estado"]')).toHaveValue("read");
    expect(screen.getByRole("search")).toHaveAttribute("method", "get");
  });

  it("omits the status field and uses clean URLs for the default filter", () => {
    const { container } = render(<BookFilters status="all" query="" />);
    expect(container.querySelector('input[name="estado"]')).toBeNull();
    expect(screen.getByRole("link", { name: "Pendiente" })).toHaveAttribute(
      "href",
      "/libros?estado=pending",
    );
    expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute("href", "/libros");
  });
});
