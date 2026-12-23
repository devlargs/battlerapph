import type { QueryClient } from '@tanstack/react-query';
import { queryClient as defaultClient } from '@/utils/queryClient';
import type { ListParams, Paginated } from './client';

type FieldsOf<T> = keyof T | (keyof T)[];

/**
 * The record fields a list's rows and order depend on for the given params:
 * the searched fields while searching, the sorted column, and the fields each
 * set filter tests. The default order (newest first) never changes on edit.
 */
export function listFields<T>(
  params: object,
  searchFields: (keyof T)[],
  filters: Record<string, FieldsOf<T>> = {}
): (keyof T)[] {
  const values = params as ListParams & Record<string, unknown>;
  const fields: (keyof T)[] = [];
  if (values.search?.trim()) {
    fields.push(...searchFields);
  }
  if (values.sortBy) {
    fields.push(values.sortBy as keyof T);
  }
  for (const [param, field] of Object.entries(filters)) {
    if (values[param] !== undefined) {
      fields.push(...(Array.isArray(field) ? field : [field]));
    }
  }
  return fields;
}

const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Brings an edited record into the cache without refetching whole lists.
 * For each cached `[...entityKey, 'list', params]` query:
 * - the record is on it and no field the list depends on changed → the row is
 *   replaced in place (list-only fields such as win records are kept);
 * - the record is on it and such a field changed → the list is refetched;
 * - the record is not on it → it is marked stale and refetched when next shown.
 * Other queries of the entity (details, pickers) are invalidated as usual.
 */
export async function applySavedRecord<R extends { id: string }, P = object>(
  entityKey: readonly string[],
  record: R,
  listDependsOn: (params: P) => readonly PropertyKey[],
  client: QueryClient = defaultClient
): Promise<void> {
  const pending: Promise<unknown>[] = [];
  for (const query of client.getQueryCache().findAll({ queryKey: [...entityKey, 'list'] })) {
    const data = query.state.data as Paginated<R> | undefined;
    const current = data?.items.find((item) => item.id === record.id);
    if (!data || !current) {
      pending.push(
        client.invalidateQueries({ queryKey: query.queryKey, exact: true, refetchType: 'none' })
      );
      continue;
    }
    const params = (query.queryKey[entityKey.length + 1] ?? {}) as P;
    const before = current as Record<PropertyKey, unknown>;
    const after = record as Record<PropertyKey, unknown>;
    const affected = listDependsOn(params).some((field) => !sameValue(before[field], after[field]));
    if (affected) {
      pending.push(client.invalidateQueries({ queryKey: query.queryKey, exact: true }));
      continue;
    }
    client.setQueryData<Paginated<R>>(query.queryKey, {
      ...data,
      items: data.items.map((item) => (item.id === record.id ? { ...item, ...record } : item)),
    });
  }
  pending.push(
    client.invalidateQueries({
      queryKey: entityKey,
      predicate: (query) => query.queryKey[entityKey.length] !== 'list',
    })
  );
  await Promise.all(pending);
}
