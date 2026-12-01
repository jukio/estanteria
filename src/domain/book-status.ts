export const BOOK_STATUSES = ["pending", "reading", "read"] as const;

export type BookStatus = (typeof BOOK_STATUSES)[number];

export const STATUS_LABELS: Record<BookStatus, string> = {
  pending: "Pendiente",
  reading: "Leyendo",
  read: "Leído",
};
