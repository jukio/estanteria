"use client";

import { useActionState } from "react";
import { NOTES_MAX_LENGTH } from "@/domain";
import type { FormAction } from "./form-state";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

type Field = "title" | "author" | "notes";

/**
 * React resets uncontrolled forms after every action. The action echoes back the typed values on
 * failure (so nothing is lost) and returns none on success (so the form comes back empty).
 */
export function AddBookForm({ action }: { action: FormAction<Field> }) {
  const [state, formAction] = useActionState(action, null);

  return (
    <section
      aria-labelledby="add-book-heading"
      className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6"
    >
      <h2 id="add-book-heading" className="font-serif text-xl font-semibold">
        Añadir libro
      </h2>
      <form action={formAction} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
        <TextField
          label="Título"
          name="title"
          maxLength={200}
          defaultValue={state?.values?.title}
          errors={state?.fieldErrors?.title}
        />
        <TextField
          label="Autor"
          name="author"
          maxLength={120}
          defaultValue={state?.values?.author}
          errors={state?.fieldErrors?.author}
        />
        <div className="sm:col-span-2">
          <TextField
            label="Notas"
            name="notes"
            multiline
            optional
            maxLength={NOTES_MAX_LENGTH}
            defaultValue={state?.values?.notes}
            errors={state?.fieldErrors?.notes}
          />
        </div>

        {state && !state.ok && state.message && (
          <p
            role="alert"
            className="rounded-control bg-danger-soft px-3 py-2.5 text-sm text-danger sm:col-span-2"
          >
            {state.message}
          </p>
        )}

        <div className="sm:col-span-2">
          <SubmitButton pendingLabel="Añadiendo…">Añadir libro</SubmitButton>
        </div>
      </form>
    </section>
  );
}
