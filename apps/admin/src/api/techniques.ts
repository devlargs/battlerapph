import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { TechniqueRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  containsPattern,
  expectRows,
  pageRange,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';

export interface Technique {
  id: string;
  name: string;
  slug: string | null;
  createdAt: string;
}

export interface TechniqueInput {
  name: string;
}

export type TechniqueSortBy = 'createdAt' | 'name';

export const techniqueKeys = {
  all: ['techniques'] as const,
  list: (params: ListParams<TechniqueSortBy>) => ['techniques', 'list', params] as const,
};

const toTechnique = (row: TechniqueRow): Technique => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  createdAt: row.created_at,
});

export async function fetchTechniques(
  params: ListParams<TechniqueSortBy>
): Promise<Paginated<Technique>> {
  const { page = 1, limit = 10, search } = params;
  const order = resolveOrder(params, { createdAt: 'created_at', name: 'name' }, 'name');
  let query = supabase.from('techniques').select('*', { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const rows = (unwrap({ data, error }) ?? []) as TechniqueRow[];
  return { items: rows.map(toTechnique), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useTechniquesQuery(params: ListParams<TechniqueSortBy>) {
  return useQuery({ queryKey: techniqueKeys.list(params), queryFn: () => fetchTechniques(params) });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: techniqueKeys.all });

export function useSaveTechnique() {
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: Partial<TechniqueInput> }) => {
      const values = { name: input.name?.trim() };
      if (id) {
        const rows = unwrap(
          await supabase.from('techniques').update(values).eq('id', id).select('id')
        );
        expectRows(rows, 'update the technique');
        return id;
      }
      return unwrap(await supabase.from('techniques').insert(values).select('id').single())
        .id as string;
    },
    onSuccess: invalidate,
  });
}

export async function deleteTechnique(id: string) {
  expectRows(
    unwrap(await supabase.from('techniques').delete().eq('id', id).select('id')),
    'delete the technique'
  );
}

export function useDeleteTechnique() {
  return useMutation({ mutationFn: deleteTechnique, onSuccess: invalidate });
}
