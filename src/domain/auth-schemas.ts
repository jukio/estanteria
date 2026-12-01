import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;

const emailSchema = z
  .string({ error: "Escribe tu email." })
  .trim()
  .min(1, "Escribe tu email.")
  .pipe(z.email("Escribe un email válido."));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Escribe tu contraseña." }).min(1, "Escribe tu contraseña."),
});

export const signupSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: "Escribe una contraseña." })
    .min(
      PASSWORD_MIN_LENGTH,
      `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    )
    .max(
      PASSWORD_MAX_LENGTH,
      `La contraseña no puede superar los ${PASSWORD_MAX_LENGTH} caracteres.`,
    ),
});
