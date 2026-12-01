import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
import { signUpAction } from "../auth/actions";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center gap-8 px-4 py-10 sm:justify-center">
      <Logo />
      <AuthForm mode="signup" action={signUpAction} />
    </main>
  );
}
