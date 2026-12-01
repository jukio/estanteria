"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PASSWORD_MIN_LENGTH } from "@/domain";
import type { FormAction } from "./form-state";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

type Field = "email" | "password";
type Props = { mode: "login" | "signup"; action: FormAction<Field> };

const COPY = {
  login: {
    title: "Te estábamos esperando",
    subtitle: "Entra para ver tu estantería.",
    submit: "Entrar",
    pending: "Entrando…",
    alt: { text: "¿Aún no tienes cuenta?", link: "Crea una", href: "/registro" },
  },
  signup: {
    title: "Crea tu estantería",
    subtitle: "Solo necesitas un email y una contraseña.",
    submit: "Crear cuenta",
    pending: "Creando cuenta…",
    alt: { text: "¿Ya tienes cuenta?", link: "Entra", href: "/login" },
  },
} as const;

export function AuthForm({ mode, action }: Props) {
  const [state, formAction] = useActionState(action, null);
  const copy = COPY[mode];

  return (
    <div className="animate-rise w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">{copy.title}</h1>
      <p className="mt-1.5 text-ink-muted">{copy.subtitle}</p>

      <form action={formAction} noValidate className="mt-6 flex flex-col gap-4">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state?.values?.email}
          errors={state?.fieldErrors?.email}
        />
        <TextField
          label="Contraseña"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          hint={mode === "signup" ? `Mínimo ${PASSWORD_MIN_LENGTH} caracteres.` : undefined}
          errors={state?.fieldErrors?.password}
        />

        {state?.message && (
          <p
            role={state.ok ? "status" : "alert"}
            className={`rounded-control px-3 py-2.5 text-sm ${
              state.ok ? "bg-accent-soft text-ink" : "bg-danger-soft text-danger"
            }`}
          >
            {state.message}
          </p>
        )}

        <SubmitButton size="lg" pendingLabel={copy.pending} className="mt-1">
          {copy.submit}
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        {copy.alt.text}{" "}
        <Link
          href={copy.alt.href}
          className="font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {copy.alt.link}
        </Link>
      </p>
    </div>
  );
}
