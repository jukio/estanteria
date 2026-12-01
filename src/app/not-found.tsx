import Link from "next/link";
import { buttonStyles } from "@/components/button-styles";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-serif text-6xl font-semibold text-accent">404</p>
      <h1 className="font-serif text-2xl font-semibold">Esta página no está en la estantería</h1>
      <p className="text-ink-muted">Puede que el enlace esté mal escrito o que ya no exista.</p>
      <Link href="/" className={buttonStyles()}>
        Volver al inicio
      </Link>
    </main>
  );
}
