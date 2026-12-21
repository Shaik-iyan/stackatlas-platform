import { SERVICE_TYPES, type ServiceQuery } from "../types/api";

export const PAGE_SIZE = 10;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first", sortBy: "createdAt", order: "desc" },
  { value: "oldest", label: "Oldest first", sortBy: "createdAt", order: "asc" },
  { value: "name-asc", label: "Name A–Z", sortBy: "name", order: "asc" },
  { value: "name-desc", label: "Name Z–A", sortBy: "name", order: "desc" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

// Turns the URL (?page=2&type=API&search=pay&sort=name-asc) into a safe query.
// Anything invalid falls back to a default, so a hand-edited URL can never
// make the backend answer 400 "Invalid pagination parameters".
export function readServiceFilters(params: URLSearchParams): {
  query: ServiceQuery;
  sort: SortValue;
} {
  const pageNumber = Number(params.get("page"));
  const page = Number.isInteger(pageNumber) && pageNumber >= 1 ? pageNumber : 1;

  const type = SERVICE_TYPES.find((t) => t === params.get("type"));
  const sort = SORT_OPTIONS.find((o) => o.value === params.get("sort")) ?? SORT_OPTIONS[0];
  const search = params.get("search")?.trim() || undefined;

  return {
    query: { page, limit: PAGE_SIZE, search, type, sortBy: sort.sortBy, order: sort.order },
    sort: sort.value,
  };
}