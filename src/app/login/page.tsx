import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
import { signInAction } from "../auth/actions";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center gap-8 px-4 py-10 sm:justify-center">
      <Logo />
      <AuthForm mode="login" action={signInAction} />
    </main>
  );
}
