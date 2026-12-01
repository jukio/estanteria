"use client";

import { buttonStyles } from "@/components/button-styles";

export default function RootError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-serif text-3xl font-semibold">Algo no ha ido bien</h1>
      <p role="alert" className="text-ink-muted">
        Ha ocurrido un error inesperado. Inténtalo de nuevo.
      </p>
      <button type="button" onClick={reset} className={buttonStyles()}>
        Reintentar
      </button>
    </main>
  );
}
