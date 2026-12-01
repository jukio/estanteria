"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { loginSchema, signupSchema } from "@/domain";
import type { FormState } from "@/components/form-state";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";

type AuthField = "email" | "password";
type AuthState = FormState<AuthField>;

const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

const GENERIC_ERROR = "No hemos podido completar la operación. Inténtalo de nuevo en unos minutos.";

export async function signInAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const values = { email: text(formData, "email") };
  const parsed = loginSchema.safeParse({ ...values, password: text(formData, "password") });
  if (!parsed.success) {
    return { ok: false, values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // Raw Supabase messages never reach the UI (D-25).
    const message =
      error.code === "invalid_credentials" || error.message === "Invalid login credentials"
        ? "Email o contraseña incorrectos."
        : GENERIC_ERROR;
    return { ok: false, values, message };
  }
  redirect("/libros");
}

export async function signUpAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const values = { email: text(formData, "email") };
  const parsed = signupSchema.safeParse({ ...values, password: text(formData, "password") });
  if (!parsed.success) {
    return { ok: false, values, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp(parsed.data);
  if (error) {
    return {
      ok: false,
      values,
      message: "No hemos podido crear la cuenta. Revisa los datos o prueba a iniciar sesión.",
    };
  }
  if (!data.session) {
    return { ok: true, values, message: "Revisa tu correo para confirmar la cuenta." };
  }
  redirect("/libros");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
