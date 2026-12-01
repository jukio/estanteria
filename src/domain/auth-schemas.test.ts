import { describe, expect, it } from "vitest";
import { loginSchema, signupSchema } from "./auth-schemas";

describe("loginSchema", () => {
  it("accepts valid credentials and trims the email", () => {
    const result = loginSchema.safeParse({ email: "  ana@example.com ", password: "x" });
    expect(result.success && result.data.email).toBe("ana@example.com");
  });

  it("rejects an empty email and a missing password with Spanish messages", () => {
    const result = loginSchema.safeParse({ email: "", password: null });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "Escribe tu email.",
      "Escribe tu contraseña.",
    ]);
  });

  it("rejects a malformed email", () => {
    const result = loginSchema.safeParse({ email: "ana", password: "x" });
    expect(result.error?.issues[0].message).toBe("Escribe un email válido.");
  });
});

describe("signupSchema", () => {
  it("accepts a password of exactly 8 characters", () => {
    expect(signupSchema.safeParse({ email: "a@b.es", password: "12345678" }).success).toBe(true);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = signupSchema.safeParse({ email: "a@b.es", password: "1234567" });
    expect(result.error?.issues[0].message).toBe("La contraseña debe tener al menos 8 caracteres.");
  });

  it("rejects an absurdly long password", () => {
    const result = signupSchema.safeParse({ email: "a@b.es", password: "x".repeat(73) });
    expect(result.success).toBe(false);
  });
});
