import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/infrastructure/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      signInWithPassword: mocks.signInWithPassword,
      signUp: mocks.signUp,
      signOut: mocks.signOut,
    },
  }),
}));

import { signInAction, signOutAction, signUpAction } from "./actions";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.set(key, value));
  return data;
};

beforeEach(() => vi.clearAllMocks());

describe("signInAction", () => {
  it("redirects to /libros on success", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    await expect(
      signInAction(null, form({ email: "ana@example.com", password: "secret-pass" })),
    ).rejects.toThrow("NEXT_REDIRECT:/libros");
  });

  it("maps bad credentials to a friendly Spanish message and keeps the email", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials", message: "Invalid login credentials" },
    });
    const state = await signInAction(null, form({ email: "ana@example.com", password: "nope" }));
    expect(state).toEqual({
      ok: false,
      values: { email: "ana@example.com" },
      message: "Email o contraseña incorrectos.",
    });
  });

  it("never shows raw Supabase errors", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: { code: "unexpected_failure", message: "fetch failed: db.internal:5432" },
    });
    const state = await signInAction(null, form({ email: "ana@example.com", password: "x" }));
    expect(state).toEqual({
      ok: false,
      values: { email: "ana@example.com" },
      message: "No hemos podido completar la operación. Inténtalo de nuevo en unos minutos.",
    });
    expect(JSON.stringify(state)).not.toContain("db.internal");
  });

  it("validates before calling Supabase", async () => {
    const state = await signInAction(null, form({ email: "no-es-email", password: "" }));
    expect(state).toEqual({
      ok: false,
      values: { email: "no-es-email" },
      fieldErrors: { email: ["Escribe un email válido."], password: ["Escribe tu contraseña."] },
    });
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });
});

describe("signUpAction", () => {
  it("rejects short passwords before calling Supabase", async () => {
    const state = await signUpAction(null, form({ email: "ana@example.com", password: "1234567" }));
    expect(state).toEqual({
      ok: false,
      values: { email: "ana@example.com" },
      fieldErrors: { password: ["La contraseña debe tener al menos 8 caracteres."] },
    });
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it("asks to confirm the email when Supabase returns no session", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    const state = await signUpAction(
      null,
      form({ email: "ana@example.com", password: "12345678" }),
    );
    expect(state).toEqual({
      ok: true,
      values: { email: "ana@example.com" },
      message: "Revisa tu correo para confirmar la cuenta.",
    });
  });

  it("signs in directly when a session comes back", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: { access_token: "t" } }, error: null });
    await expect(
      signUpAction(null, form({ email: "ana@example.com", password: "12345678" })),
    ).rejects.toThrow("NEXT_REDIRECT:/libros");
  });

  it("hides Supabase errors", async () => {
    mocks.signUp.mockResolvedValue({
      data: { session: null },
      error: { message: "User already registered" },
    });
    const state = await signUpAction(
      null,
      form({ email: "ana@example.com", password: "12345678" }),
    );
    expect(state).toEqual({
      ok: false,
      values: { email: "ana@example.com" },
      message: "No hemos podido crear la cuenta. Revisa los datos o prueba a iniciar sesión.",
    });
    expect(JSON.stringify(state)).not.toContain("already registered");
  });
});

describe("signOutAction", () => {
  it("signs out and goes to /login", async () => {
    mocks.signOut.mockResolvedValue({ error: null });
    await expect(signOutAction()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
  });
});
