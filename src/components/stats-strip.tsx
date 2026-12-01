import { STATUS_LABELS, type BookStats } from "@/domain";

const ratingFormat = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

type Props = { stats: BookStats; year: number };

export function StatsStrip({ stats, year }: Props) {
  const items = [
    { label: "Total", value: String(stats.total) },
    { label: `${STATUS_LABELS.pending}s`, value: String(stats.byStatus.pending) },
    { label: STATUS_LABELS.reading, value: String(stats.byStatus.reading) },
    { label: `${STATUS_LABELS.read}s`, value: String(stats.byStatus.read) },
    {
      label: "Valoración media",
      value: stats.averageRating === null ? "—" : `★ ${ratingFormat.format(stats.averageRating)}`,
    },
    { label: `Leídos en ${year}`, value: String(stats.readThisYear) },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line shadow-card sm:grid-cols-3 lg:grid-cols-6">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-0.5 bg-surface px-4 py-3.5">
          <dt className="text-xs font-medium text-ink-muted">{label}</dt>
          <dd className="font-serif text-2xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
