import { SEARCH_QUERY_MAX_LENGTH, statusSchema, type BookFilter } from "@/domain";

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Turns untrusted URL params into a valid filter: unknown status falls back to "all"; the query is trimmed and capped. */
export function parseFilter(params: SearchParams) {
  const status = statusSchema.safeParse(first(params.estado));
  const query = (first(params.q) ?? "").trim().slice(0, SEARCH_QUERY_MAX_LENGTH);
  return { status: status.success ? status.data : ("all" as const), query } satisfies BookFilter;
}
