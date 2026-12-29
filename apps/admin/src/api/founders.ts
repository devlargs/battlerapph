import { useMutation, useQuery } from '@tanstack/react-query';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { FounderRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  compact,
  containsPattern,
  expectRows,
  pageRange,
  resolveOrder,
  text,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { imageColumns, type ImageChange } from './images';
import { applySavedRecord, listFields } from './listCache';

export interface Founder {
  id: string;
  alias: string;
  slug: string | null;
  firstName: string | null;
  lastName: string | null;
  image: string | null;
  imageSource: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  website: string | null;
  emcee: { id: string; alias: string } | null;
  createdAt: string;
}

export interface FounderInput {
  alias: string;
  firstName: string | null;
  lastName: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  website: string | null;
  emceeId: string | null;
}

export type FounderSortBy = 'createdAt' | 'alias' | 'firstName' | 'lastName';

export const founderKeys = {
  all: ['founders'] as const,
  list: (params: ListParams<FounderSortBy>) => ['founders', 'list', params] as const,
};

type FounderWithEmcee = FounderRow & { emcee: { id: string; alias: string } | null };

const FOUNDER_SELECT = '*, emcee:emcees(id, alias)';

const toFounder = (row: FounderWithEmcee): Founder => ({
  id: row.id,
  alias: row.alias,
  slug: row.slug,
  firstName: row.first_name,
  lastName: row.last_name,
  image: row.image,
  imageSource: row.image_source,
  facebook: row.facebook,
  instagram: row.instagram,
  twitter: row.twitter,
  website: row.website,
  emcee: row.emcee,
  createdAt: row.created_at,
});

export async function fetchFounders(
  params: ListParams<FounderSortBy>
): Promise<Paginated<Founder>> {
  const { page = 1, limit = 10, search } = params;
  const order = resolveOrder(
    params,
    { createdAt: 'created_at', alias: 'alias', firstName: 'first_name', lastName: 'last_name' },
    'alias'
  );
  let query = supabase.from('founders').select(FOUNDER_SELECT, { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('alias', containsPattern(search));
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as unknown as FounderWithEmcee[];
  return { items: rows.map(toFounder), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useFoundersQuery(
  params: ListParams<FounderSortBy>,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: founderKeys.list(params),
    queryFn: () => fetchFounders(params),
    ...options,
  });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: founderKeys.all });

const founderListFields = (params: ListParams<FounderSortBy>) =>
  listFields<Founder>(params, ['alias']);

export interface SaveFounderVariables {
  id?: string;
  input: Partial<FounderInput>;
  image?: ImageChange;
  currentName?: string;
  currentImage?: string | null;
}

export function useSaveFounder() {
  return useMutation({
    mutationFn: async ({ id, input, image, currentName, currentImage }: SaveFounderVariables) => {
      const imageValues = await imageColumns(image, 'founder', input.alias ?? currentName ?? '');
      const values = compact({
        alias: input.alias?.trim(),
        first_name: text(input.firstName),
        last_name: text(input.lastName),
        facebook: text(input.facebook),
        instagram: text(input.instagram),
        twitter: text(input.twitter),
        website: text(input.website),
        emcee_id: text(input.emceeId),
        ...imageValues,
      });
      if (id) {
        const [row] = expectRows(
          unwrap(
            await supabase.from('founders').update(values).eq('id', id).select(FOUNDER_SELECT)
          ),
          'update the founder'
        );
        if (imageValues && imageValues.image !== currentImage) {
          void removeStoredImage(currentImage);
        }
        return toFounder(row as unknown as FounderWithEmcee);
      }
      return toFounder(
        unwrap(
          await supabase.from('founders').insert(values).select(FOUNDER_SELECT).single()
        ) as unknown as FounderWithEmcee
      );
    },
    onSuccess: (founder, { id }) =>
      id ? applySavedRecord(founderKeys.all, founder, founderListFields) : invalidate(),
  });
}

export async function deleteFounder(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('founders').delete().eq('id', id).select('id, image')),
    'delete the founder'
  );
  void removeStoredImage(rows[0].image);
}

export function useDeleteFounder() {
  return useMutation({ mutationFn: deleteFounder, onSuccess: invalidate });
}
