export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Cargando tu estantería"
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6"
    >
      <div className="h-9 w-56 animate-pulse rounded-control bg-sunken" />
      <div className="mt-6 h-24 animate-pulse rounded-card bg-sunken" />
      <div className="mt-6 h-56 animate-pulse rounded-card bg-sunken" />
      <div className="mt-6 flex flex-col gap-4">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-32 animate-pulse rounded-card bg-sunken" />
        ))}
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
