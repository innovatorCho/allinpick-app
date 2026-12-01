/**
 * The admin product list's search and filter (/admin?q=&curator=), carried
 * through to a product's admin page and back so "목록으로" and deleting a
 * product return to the same narrowed list.
 */
export type CuratorFilter = "all" | "missing" | "set";

export interface AdminListState {
  q: string;
  curator: CuratorFilter;
}

type Param = string | string[] | undefined;

function first(v: Param): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export function parseAdminListState(params: { q?: Param; curator?: Param }): AdminListState {
  const curator = first(params.curator);
  return {
    q: first(params.q).trim().slice(0, 100),
    curator: curator === "missing" || curator === "set" ? curator : "all",
  };
}

/** "?q=…&curator=…", or "" for the unfiltered list. Only known keys, so it is safe to redirect to. */
export function adminListQuery(state: AdminListState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.curator !== "all") params.set("curator", state.curator);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Lowercase, no spaces — "라로슈 포제" finds "라로슈포제". */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "");
}

export function matchesAdminSearch(p: { id: string; name: string; brand: string }, q: string): boolean {
  const terms = q.split(/\s+/).filter(Boolean).map(normalize);
  const haystack = normalize(`${p.brand} ${p.name} ${p.id}`);
  return terms.every((t) => haystack.includes(t));
}
