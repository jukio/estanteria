import { z } from "zod";
import { BOOK_STATUSES } from "./book-status";

export const NOTES_MAX_LENGTH = 1000;

export const newBookSchema = z.object({
  title: z
    .string({ error: "Escribe el título." })
    .trim()
    .min(1, "Escribe el título.")
    .max(200, "El título no puede superar los 200 caracteres."),
  author: z
    .string({ error: "Escribe el autor." })
    .trim()
    .min(1, "Escribe el autor.")
    .max(120, "El autor no puede superar los 120 caracteres."),
  notes: z
    .string()
    .trim()
    .max(NOTES_MAX_LENGTH, `Las notas no pueden superar los ${NOTES_MAX_LENGTH} caracteres.`)
    .nullish()
    .transform((notes) => notes || null),
});

export const bookIdSchema = z.uuid({ error: "El identificador del libro no es válido." });

export const statusSchema = z.enum(BOOK_STATUSES, { error: "El estado no es válido." });

export const ratingSchema = z
  .number({ error: "La valoración debe ser un número." })
  .int("La valoración debe ser un número entero.")
  .min(1, "La valoración mínima es 1.")
  .max(5, "La valoración máxima es 5.");

export type NewBook = z.output<typeof newBookSchema>;
