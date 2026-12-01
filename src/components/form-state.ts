/** State returned by form Server Actions and consumed through `useActionState`. */
export type FormState<Field extends string> = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<Field, string[]>>;
  /** Echoed back so the form keeps what the user typed after an error. */
  values?: Partial<Record<Field, string>>;
} | null;

export type FormAction<Field extends string> = (
  previous: FormState<Field>,
  formData: FormData,
) => Promise<FormState<Field>>;

/** Result of a one-off mutation (change status, rate, delete). */
export type ActionResult = { ok: true } | { ok: false; message: string };
