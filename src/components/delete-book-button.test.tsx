import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DeleteBookButton } from "./delete-book-button";

describe("DeleteBookButton", () => {
  it("moves focus to the safe option when asking and back to Eliminar when cancelling", async () => {
    render(<DeleteBookButton bookTitle="Dune" onConfirm={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Eliminar Dune" })).not.toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar Dune" }));
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("button", { name: "Eliminar Dune" })).toHaveFocus();
  });

  it("only calls onConfirm after the explicit confirmation", async () => {
    const onConfirm = vi.fn();
    render(<DeleteBookButton bookTitle="Dune" onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole("button", { name: "Eliminar Dune" }));
    expect(onConfirm).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Sí, eliminar" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
