import { BOOK_STATUSES, STATUS_LABELS, type BookStatus } from "@/domain";

type Props = {
  value: BookStatus;
  onChange: (status: BookStatus) => void;
  disabled?: boolean;
  bookTitle: string;
};

/** Segmented control to move a book between statuses. */
export function StatusControl({ value, onChange, disabled, bookTitle }: Props) {
  return (
    <div
      role="group"
      aria-label={`Estado de ${bookTitle}`}
      className="inline-flex rounded-control bg-sunken p-0.5"
    >
      {BOOK_STATUSES.map((status) => {
        const active = status === value;
        return (
          <button
            key={status}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => !active && onChange(status)}
            className={`h-8 rounded-[0.5rem] px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${
              active ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink"
            }`}
          >
            {STATUS_LABELS[status]}
          </button>
        );
      })}
    </div>
  );
}
