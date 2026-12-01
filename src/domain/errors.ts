export type DomainErrorCode = "invalid_rating" | "rating_requires_read";

/** A business rule was violated. The message is safe to show to the user. */
export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
