import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLibrary, systemClock } from "@/application";
import { SEARCH_QUERY_MAX_LENGTH, statusSchema, yearOf, type BookFilter } from "@/domain";
import { AddBookForm } from "@/components/add-book-form";
import { AppHeader } from "@/components/app-header";
import { BookFilters } from "@/components/book-filters";
import { BookList } from "@/components/book-list";
import { StatsStrip } from "@/components/stats-strip";
import { signOutAction } from "../auth/actions";
import { addBookAction, changeStatusAction, deleteBookAction, rateBookAction } from "./actions";
import { getLibraryContext } from "./library-context";

export const metadata: Metadata = { title: "Mi estantería" };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

function parseFilter(params: Record<string, string | string[] | undefined>) {
  const status = statusSchema.safeParse(first(params.estado));
  const query = (first(params.q) ?? "").trim().slice(0, SEARCH_QUERY_MAX_LENGTH);
  return { status: status.success ? status.data : ("all" as const), query } satisfies BookFilter;
}

export default async function LibrosPage({ searchParams }: PageProps<"/libros">) {
  // The proxy already redirects guests; this re-check is the authoritative one (D-23, D-24).
  const context = await getLibraryContext();
  if (!context) redirect("/login");

  const filter = parseFilter(await searchParams);
  const now = systemClock.now();
  const library = await getLibrary(context.repo, systemClock, filter);
  if (!library.ok) throw new Error(library.error.message);

  return (
    <>
      <AppHeader email={context.user.email ?? ""} signOutAction={signOutAction} />
      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Mi estantería
          </h1>
          <p className="mt-1 text-ink-muted">
            Lo que quieres leer, lo que lees y lo que ya has leído.
          </p>
        </div>

        <StatsStrip stats={library.value.stats} year={yearOf(now)} />
        <AddBookForm action={addBookAction} />

        <section aria-labelledby="books-heading" className="flex flex-col gap-4">
          <h2 id="books-heading" className="sr-only">
            Tus libros
          </h2>
          <BookFilters status={filter.status} query={filter.query} />
          <BookList
            books={library.value.books}
            hasAnyBooks={library.value.stats.total > 0}
            actions={{
              changeStatus: changeStatusAction,
              rate: rateBookAction,
              remove: deleteBookAction,
            }}
          />
        </section>
      </main>
    </>
  );
}
