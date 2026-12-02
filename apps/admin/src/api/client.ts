import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export type SortOrder = 'asc' | 'desc';

/** What every paginated admin table shows under its rows. */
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

/** Filters shared by the list tables: page-based, one search box, one sort column. */
export interface ListParams<SortBy extends string = string> {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
}

/** Returns the data of a supabase-js call, throwing its error instead. */
export function unwrap<T>({ data, error }: { data: T; error: unknown }): NonNullable<T> {
  if (error) {
    throw error;
  }
  return data as NonNullable<T>;
}

/** The inclusive row range PostgREST wants for a page. */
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

/** A case-insensitive "contains" pattern for `ilike`, with the wildcards escaped. */
export function containsPattern(term: string): string {
  return `%${term.trim().replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

/**
 * The same pattern quoted for use inside a PostgREST `or=(…)` filter, where
 * commas and parentheses would otherwise end the value.
 */
export function quotedContainsPattern(term: string): string {
  return `"${containsPattern(term).replace(/["\\]/g, (char) => `\\${char}`)}"`;
}

/**
 * The API's list ordering: the chosen column, else the searched column
 * ascending, else newest first.
 */
export function resolveOrder<SortBy extends string>(
  params: ListParams<SortBy>,
  columns: Record<SortBy, string>,
  searchColumn?: string
): { column: string; ascending: boolean } {
  if (params.sortBy && columns[params.sortBy]) {
    return { column: columns[params.sortBy], ascending: params.sortOrder !== 'desc' };
  }
  if (params.search?.trim() && searchColumn) {
    return { column: searchColumn, ascending: params.sortOrder !== 'desc' };
  }
  return { column: 'created_at', ascending: false };
}

/** Throws when an update/delete reached no row, which is how RLS says "no". */
export function expectRows<T>(rows: T[] | null, action: string): T[] {
  if (!rows || rows.length === 0) {
    throw new Error(`Could not ${action}: it no longer exists or you do not have permission.`);
  }
  return rows;
}

/**
 * Calls an edge function and turns a non-2xx response into an Error carrying
 * the function's own `{ error }` message.
 */
export async function invokeFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, { body });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const payload = await (error.context as Response)
        .clone()
        .json()
        .catch(() => null);
      const message =
        (payload && (payload.error?.message ?? payload.error ?? payload.message)) || error.message;
      throw new Error(typeof message === 'string' ? message : error.message);
    }
    throw error;
  }

  return data as T;
}

/** A trimmed text column value: undefined stays absent, blank becomes null. */
export function text(value: string | null | undefined): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  return value?.trim() || null;
}

/** Drops the undefined keys so an update only touches what changed. */
export function compact<T extends Record<string, unknown>>(values: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

/** The audit columns every content row carries, for tables that show them. */
export interface AuditUser {
  email: string;
  username: string;
}
