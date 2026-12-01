"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  addBook,
  changeBookStatus,
  deleteBook,
  rateBook,
  systemClock,
  type Result,
} from "@/application";
import { bookIdSchema, newBookSchema, ratingSchema, statusSchema } from "@/domain";
import type { ActionResult, FormState } from "@/components/form-state";
import { getLibraryContext } from "./library-context";

type AddBookState = FormState<"title" | "author" | "notes">;

const SESSION_EXPIRED = "Tu sesión ha caducado. Vuelve a entrar.";
const INVALID_REQUEST = "La petición no es válida.";

const toActionResult = (result: Result<unknown>): ActionResult => {
  if (!result.ok) return { ok: false, message: result.error.message };
  revalidatePath("/libros");
  return { ok: true };
};

export async function addBookAction(
  _previous: AddBookState,
  formData: FormData,
): Promise<AddBookState> {
  const raw = {
    title: formData.get("title"),
    author: formData.get("author"),
    notes: formData.get("notes"),
  };
  const values = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, typeof value === "string" ? value : ""]),
  );

  const parsed = newBookSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const context = await getLibraryContext();
  if (!context) return { ok: false, values, message: SESSION_EXPIRED };

  const result = await addBook(context.repo, parsed.data);
  if (!result.ok) {
    return {
      ok: false,
      values,
      message: result.error.message,
      fieldErrors: result.error.fieldErrors,
    };
  }
  revalidatePath("/libros");
  return { ok: true };
}

export async function changeStatusAction(id: unknown, status: unknown): Promise<ActionResult> {
  const parsedId = bookIdSchema.safeParse(id);
  const parsedStatus = statusSchema.safeParse(status);
  if (!parsedId.success || !parsedStatus.success) return { ok: false, message: INVALID_REQUEST };

  const context = await getLibraryContext();
  if (!context) return { ok: false, message: SESSION_EXPIRED };
  return toActionResult(
    await changeBookStatus(context.repo, systemClock, parsedId.data, parsedStatus.data),
  );
}

export async function rateBookAction(id: unknown, rating: unknown): Promise<ActionResult> {
  const parsedId = bookIdSchema.safeParse(id);
  const parsedRating = ratingSchema.safeParse(rating);
  if (!parsedId.success || !parsedRating.success) return { ok: false, message: INVALID_REQUEST };

  const context = await getLibraryContext();
  if (!context) return { ok: false, message: SESSION_EXPIRED };
  return toActionResult(await rateBook(context.repo, parsedId.data, parsedRating.data));
}

export async function deleteBookAction(id: unknown): Promise<ActionResult> {
  const parsedId = bookIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, message: INVALID_REQUEST };

  const context = await getLibraryContext();
  if (!context) return { ok: false, message: SESSION_EXPIRED };
  return toActionResult(await deleteBook(context.repo, parsedId.data));
}
