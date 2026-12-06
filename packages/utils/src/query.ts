export interface PageInfo {
  totalCount: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface Paginated<T> {
  items: T[];
  pageInfo: PageInfo;
}

export function pageRange(page = 1, limit = 10): [number, number] {
  const from = (Math.max(page, 1) - 1) * limit;
  return [from, from + limit - 1];
}

export function toPageInfo(totalCount: number, page = 1, limit = 10): PageInfo {
  const totalPages = Math.ceil(totalCount / limit);
  return {
    totalCount,
    totalPages,
    currentPage: page,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export function containsPattern(term: string): string {
  return `%${term.trim().replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

export function quotedContainsPattern(term: string): string {
  return `"${containsPattern(term).replace(/["\\]/g, (char) => `\\${char}`)}"`;
}
