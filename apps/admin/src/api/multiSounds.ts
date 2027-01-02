import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { MultiSoundRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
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

export interface MultiSoundInput {
  phrase: string;
  syllables: string[];
  sounds: string[];
  note?: string | null;
}

export interface MultiSound extends MultiSoundInput {
  id: string;
  note: string | null;
  createdAt: string;
}

export type MultiSoundSortBy = 'createdAt' | 'phrase';

export const multiSoundKeys = {
  all: ['multiSounds'] as const,
  list: (params: ListParams<MultiSoundSortBy>) => ['multiSounds', 'list', params] as const,
  everyEntry: ['multiSounds', 'every'] as const,
};

/** The most rows one request returns. */
const READ_LIMIT = 1000;

const toMultiSound = (row: MultiSoundRow): MultiSound => ({
  id: row.id,
  phrase: row.phrase,
  syllables: row.syllables,
  sounds: row.sounds,
  note: row.note,
  createdAt: row.created_at,
});

const toValues = ({ phrase, syllables, sounds, note }: MultiSoundInput) => ({
  phrase: phrase.trim(),
  syllables,
  sounds,
  ...(note === undefined ? {} : { note: text(note) }),
});

export async function fetchMultiSounds(
  params: ListParams<MultiSoundSortBy>
): Promise<Paginated<MultiSound>> {
  const { page = 1, limit = 10, search } = params;
  const order = resolveOrder(params, { createdAt: 'created_at', phrase: 'phrase' }, 'phrase');
  let query = supabase.from('multi_sounds').select('*', { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('phrase', containsPattern(search));
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .order('id')
    .range(...pageRange(page, limit));
  const rows = (unwrap({ data, error }) ?? []) as MultiSoundRow[];
  return { items: rows.map(toMultiSound), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useMultiSoundsQuery(params: ListParams<MultiSoundSortBy>) {
  return useQuery({
    queryKey: multiSoundKeys.list(params),
    queryFn: () => fetchMultiSounds(params),
  });
}

export async function fetchEveryMultiSound(): Promise<MultiSound[]> {
  const rows: MultiSoundRow[] = [];
  for (let page = 1; ; page += 1) {
    const batch = unwrap(
      await supabase
        .from('multi_sounds')
        .select('*')
        .order('id')
        .range(...pageRange(page, READ_LIMIT))
    ) as MultiSoundRow[];
    rows.push(...batch);
    if (batch.length < READ_LIMIT) {
      return rows.map(toMultiSound);
    }
  }
}

/** Every entry, for the verse editor. */
export function useEveryMultiSound() {
  return useQuery({ queryKey: multiSoundKeys.everyEntry, queryFn: fetchEveryMultiSound });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: multiSoundKeys.all });

export function useSaveMultiSound() {
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: MultiSoundInput }) => {
      const table = supabase.from('multi_sounds');
      const rows = unwrap(
        id
          ? await table.update(toValues(input)).eq('id', id).select('id')
          : await table.insert(toValues(input)).select('id')
      );
      expectRows(rows, 'save the multi sound');
    },
    onSuccess: invalidate,
  });
}

/** Adds corrections made in the verse editor; a phrase that has an entry is replaced. */
export async function rememberMultiSounds(entries: MultiSoundInput[]) {
  expectRows(
    unwrap(
      await supabase
        .from('multi_sounds')
        .upsert(entries.map(toValues), { onConflict: 'phrase_key' })
        .select('id')
    ),
    'remember the correction'
  );
  await invalidate();
}

export function useDeleteMultiSound() {
  return useMutation({
    mutationFn: async (id: string) => {
      expectRows(
        unwrap(await supabase.from('multi_sounds').delete().eq('id', id).select('id')),
        'delete the multi sound'
      );
    },
    onSuccess: invalidate,
  });
}
