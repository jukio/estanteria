import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddBookForm } from "./add-book-form";
import type { FormAction } from "./form-state";

type Field = "title" | "author" | "notes";

describe("AddBookForm", () => {
  it("shows the field errors returned by the action and keeps what was typed", async () => {
    const action: FormAction<Field> = vi.fn(async () => ({
      ok: false,
      values: { title: "", author: "Ursula K. Le Guin", notes: "" },
      fieldErrors: { title: ["Escribe el título."] },
    }));
    render(<AddBookForm action={action} />);

    await userEvent.type(screen.getByLabelText("Autor"), "Ursula K. Le Guin");
    await userEvent.click(screen.getByRole("button", { name: "Añadir libro" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Escribe el título.");
    expect(screen.getByLabelText("Título")).toBeInvalid();
    expect(screen.getByLabelText("Autor")).toHaveValue("Ursula K. Le Guin");
  });

  it("disables the button and shows progress while the action is pending", async () => {
    let finish: () => void = () => {};
    const action: FormAction<Field> = () =>
      new Promise((resolve) => {
        finish = () => resolve({ ok: true });
      });
    render(<AddBookForm action={action} />);

    await userEvent.type(screen.getByLabelText("Título"), "Dune");
    await userEvent.type(screen.getByLabelText("Autor"), "Frank Herbert");
    await userEvent.click(screen.getByRole("button", { name: "Añadir libro" }));

    const pending = await screen.findByRole("button", { name: "Añadiendo…" });
    expect(pending).toBeDisabled();
    finish();
    expect(await screen.findByRole("button", { name: "Añadir libro" })).toBeEnabled();
  });

  it("marks notes as optional and clears the form after a successful submit", async () => {
    const action: FormAction<Field> = vi.fn(async () => ({ ok: true }));
    render(<AddBookForm action={action} />);
    expect(screen.getByText("(opcional)")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Título"), "Dune");
    await userEvent.type(screen.getByLabelText("Autor"), "Frank Herbert");
    await userEvent.click(screen.getByRole("button", { name: "Añadir libro" }));

    expect(action).toHaveBeenCalledTimes(1);
    expect(await screen.findByLabelText("Título")).toHaveValue("");
  });

  it("goes from an error to a successful submit and ends up empty", async () => {
    const action: FormAction<Field> = vi
      .fn<FormAction<Field>>()
      .mockResolvedValueOnce({
        ok: false,
        values: { title: "Dune", author: "", notes: "" },
        fieldErrors: { author: ["Escribe el autor."] },
      })
      .mockResolvedValueOnce({ ok: true });
    render(<AddBookForm action={action} />);

    await userEvent.type(screen.getByLabelText("Título"), "Dune");
    await userEvent.click(screen.getByRole("button", { name: "Añadir libro" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Escribe el autor.");
    expect(screen.getByLabelText("Título")).toHaveValue("Dune");

    await userEvent.type(screen.getByLabelText("Autor"), "Frank Herbert");
    await userEvent.click(screen.getByRole("button", { name: "Añadir libro" }));

    expect(await screen.findByLabelText("Título")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
