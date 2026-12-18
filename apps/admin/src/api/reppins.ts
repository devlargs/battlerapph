import { useMutation, useQuery } from '@tanstack/react-query';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { ReppinRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  compact,
  containsPattern,
  expectRows,
  pageRange,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { imageColumns, type ImageChange } from './images';
import { applySavedRecord, listFields } from './listCache';

export interface Reppin {
  id: string;
  name: string;
  slug: string | null;
  image: string | null;
  imageSource: string | null;
  createdAt: string;
}

export interface ReppinInput {
  name: string;
}

export type ReppinSortBy = 'createdAt' | 'name';

export const reppinKeys = {
  all: ['reppins'] as const,
  list: (params: ListParams<ReppinSortBy>) => ['reppins', 'list', params] as const,
};

const toReppin = (row: ReppinRow): Reppin => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  image: row.image,
  imageSource: row.image_source,
  createdAt: row.created_at,
});

export async function fetchReppins(params: ListParams<ReppinSortBy>): Promise<Paginated<Reppin>> {
  const { page = 1, limit = 10, search } = params;
  const order = resolveOrder(params, { createdAt: 'created_at', name: 'name' }, 'name');
  let query = supabase.from('reppins').select('*', { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as ReppinRow[];
  return { items: rows.map(toReppin), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useReppinsQuery(params: ListParams<ReppinSortBy>) {
  return useQuery({ queryKey: reppinKeys.list(params), queryFn: () => fetchReppins(params) });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: reppinKeys.all });

const reppinListFields = (params: ListParams<ReppinSortBy>) => listFields<Reppin>(params, ['name']);

export interface SaveReppinVariables {
  id?: string;
  input: Partial<ReppinInput>;
  image?: ImageChange;
  /** Used to name an uploaded image when the name itself did not change. */
  currentName?: string;
  /** The row's current image URL, removed from storage when replaced. */
  currentImage?: string | null;
}

export function useSaveReppin() {
  return useMutation({
    mutationFn: async ({ id, input, image, currentName, currentImage }: SaveReppinVariables) => {
      const imageValues = await imageColumns(image, 'reppin', input.name ?? currentName ?? '');
      const values = compact({ name: input.name?.trim(), ...imageValues });
      if (id) {
        const [row] = expectRows(
          unwrap(await supabase.from('reppins').update(values).eq('id', id).select('*')),
          'update the reppin'
        );
        if (imageValues && imageValues.image !== currentImage) {
          void removeStoredImage(currentImage);
        }
        return toReppin(row as ReppinRow);
      }
      return toReppin(
        unwrap(await supabase.from('reppins').insert(values).select('*').single()) as ReppinRow
      );
    },
    onSuccess: (reppin, { id }) =>
      id ? applySavedRecord(reppinKeys.all, reppin, reppinListFields) : invalidate(),
  });
}

export async function deleteReppin(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('reppins').delete().eq('id', id).select('id, image')),
    'delete the reppin'
  );
  void removeStoredImage(rows[0].image);
}

export function useDeleteReppin() {
  return useMutation({ mutationFn: deleteReppin, onSuccess: invalidate });
}
