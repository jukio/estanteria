import Link from "next/link";
import { BOOK_STATUSES, SEARCH_QUERY_MAX_LENGTH, STATUS_LABELS, type BookStatus } from "@/domain";
import { buttonStyles } from "./button-styles";

type Props = { status: BookStatus | "all"; query: string };

/** Builds `/libros?estado=…&q=…`, omitting defaults so URLs stay clean and shareable. */
function hrefFor(status: BookStatus | "all", query: string) {
  const params = new URLSearchParams();
  if (status !== "all") params.set("estado", status);
  if (query) params.set("q", query);
  const search = params.toString();
  return search ? `/libros?${search}` : "/libros";
}

/** Server-driven filters: tabs are links and the search box is a plain GET form. */
export function BookFilters({ status, query }: Props) {
  const tabs = [
    ["all", "Todos"] as const,
    ...BOOK_STATUSES.map((s) => [s, STATUS_LABELS[s]] as const),
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Filtrar por estado" className="-mx-1 overflow-x-auto px-1">
        <ul className="inline-flex gap-1 rounded-control bg-sunken p-0.5">
          {tabs.map(([value, label]) => {
            const active = value === status;
            return (
              <li key={value}>
                <Link
                  href={hrefFor(value, query)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-8 items-center rounded-[0.5rem] px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                    active ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form action="/libros" method="get" role="search" className="flex gap-2">
        {status !== "all" && <input type="hidden" name="estado" value={status} />}
        <label htmlFor="library-search" className="sr-only">
          Buscar por título o autor
        </label>
        <input
          id="library-search"
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Buscar título o autor"
          maxLength={SEARCH_QUERY_MAX_LENGTH}
          className="h-10 min-w-0 flex-1 rounded-control border border-line-strong bg-surface px-3 text-sm placeholder:text-ink-muted/70 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent sm:w-64 sm:flex-none"
        />
        <button type="submit" className={buttonStyles({ variant: "secondary" })}>
          Buscar
        </button>
      </form>
    </div>
  );
}
