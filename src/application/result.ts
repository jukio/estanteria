export type ErrorCode = "validation" | "not_found" | "domain" | "unexpected";

export type ResultError = {
  code: ErrorCode;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

export type Result<T> = { ok: true; value: T } | { ok: false; error: ResultError };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });

export const fail = (
  code: ErrorCode,
  message: string,
  fieldErrors?: Record<string, string[]>,
): Result<never> => ({ ok: false, error: { code, message, ...(fieldErrors && { fieldErrors }) } });
