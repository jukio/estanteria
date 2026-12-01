import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { GuestCtas, HomeCtas } from "./home-ctas";

const FEATURES = [
  ["Tres estados", "Pendiente, leyendo y leído. Mueve cada libro con un toque."],
  ["Tu valoración", "Puntúa de 1 a 5 estrellas los libros que terminas y guarda la fecha."],
  ["Tus números", "Cuántos has leído este año y cuál es tu nota media, de un vistazo."],
] as const;

const SPINES = [
  "h-28 bg-accent",
  "h-36 bg-star",
  "h-32 bg-status-read-bg",
  "h-40 bg-ink",
  "h-30 bg-accent-soft",
  "h-36 bg-accent",
  "h-28 bg-star-empty",
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between py-5">
        <Logo />
      </header>

      <main className="flex flex-1 flex-col justify-center gap-16 py-10 sm:py-16">
        <section className="animate-rise grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-medium tracking-wide text-accent uppercase">
              Tu registro personal de lecturas
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-6xl">
              Cada libro, en su sitio.
            </h1>
            <p className="mt-5 max-w-prose text-lg text-ink-muted">
              Estantería es un rincón tranquilo para apuntar lo que quieres leer, lo que tienes
              entre manos y lo que ya has terminado. Sin ruido, sin redes sociales: solo tú y tus
              libros.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Suspense fallback={<GuestCtas />}>
                <HomeCtas />
              </Suspense>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex items-end justify-center gap-2 border-b-4 border-line-strong pb-0 md:justify-end"
          >
            {SPINES.map((spine, index) => (
              <div
                key={index}
                className={`w-7 rounded-t-md shadow-card sm:w-9 ${spine} ${index === 4 ? "rotate-6 origin-bottom-left" : ""}`}
              />
            ))}
          </div>
        </section>

        <section aria-label="Qué puedes hacer" className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map(([title, text]) => (
            <div key={title} className="rounded-card border border-line bg-surface p-5 shadow-card">
              <h2 className="font-serif text-lg font-semibold">{title}</h2>
              <p className="mt-1.5 text-sm text-ink-muted">{text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-line py-6 text-center text-sm text-ink-muted">
        Estantería · Hecho con calma para lectores.
      </footer>
    </div>
  );
}
