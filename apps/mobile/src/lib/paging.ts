export type PagedResult<T> = { hits: T[]; totalHits: number; limit: number; offset: number };

export function nextPageParam<T>(lastPage: PagedResult<T>): number | undefined {
  const loaded = lastPage.offset + lastPage.hits.length;
  if (lastPage.hits.length === 0 || loaded >= lastPage.totalHits) return undefined;
  return Math.floor(lastPage.offset / Math.max(lastPage.limit, 1)) + 2;
}

export function flattenPages<T>(pages: PagedResult<T>[] | undefined): T[] {
  return (pages ?? []).flatMap((page) => page.hits);
}

export function totalOf<T>(pages: PagedResult<T>[] | undefined): number {
  return pages?.[0]?.totalHits ?? 0;
}
