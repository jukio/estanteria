import { STATUS_LABELS, type BookStatus } from "@/domain";

const styles: Record<BookStatus, string> = {
  pending: "bg-status-pending-bg text-status-pending-fg",
  reading: "bg-status-reading-bg text-status-reading-fg",
  read: "bg-status-read-bg text-status-read-fg",
};

export function StatusPill({ status }: { status: BookStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}
