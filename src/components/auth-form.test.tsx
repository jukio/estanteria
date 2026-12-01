import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AuthForm } from "./auth-form";
import type { FormAction } from "./form-state";

type Field = "email" | "password";

describe("AuthForm", () => {
  it("shows an announced error and keeps the email after a failed login", async () => {
    const action: FormAction<Field> = vi.fn(async () => ({
      ok: false,
      values: { email: "ana@example.com" },
      message: "Email o contraseña incorrectos.",
    }));
    render(<AuthForm mode="login" action={action} />);

    await userEvent.type(screen.getByLabelText("Email"), "ana@example.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email o contraseña incorrectos.");
    expect(screen.getByLabelText("Email")).toHaveValue("ana@example.com");
  });

  it("shows field errors on signup and the password rule hint", async () => {
    const action: FormAction<Field> = vi.fn(async () => ({
      ok: false,
      fieldErrors: { password: ["La contraseña debe tener al menos 8 caracteres."] },
    }));
    render(<AuthForm mode="signup" action={action} />);
    expect(screen.getByText("Mínimo 8 caracteres.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("al menos 8 caracteres");
    expect(screen.getByLabelText("Contraseña")).toBeInvalid();
  });

  it("shows the confirmation notice as a status, not an error", async () => {
    const action: FormAction<Field> = async () => ({
      ok: true,
      message: "Revisa tu correo para confirmar la cuenta.",
    });
    render(<AuthForm mode="signup" action={action} />);
    await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Revisa tu correo");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("links to the other auth page", () => {
    render(<AuthForm mode="login" action={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Crea una" })).toHaveAttribute("href", "/registro");
  });
});
