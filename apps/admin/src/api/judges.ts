import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { JudgeRow } from '@/types/database';
import {
  containsPattern,
  pageRange,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { fetchEmceeOptions } from './emcees';

export interface Judge {
  id: string;
  name: string;
}

export const judgeKeys = {
  all: ['judges'] as const,
  list: (params: ListParams) => ['judges', 'list', params] as const,
};

export async function fetchJudges(params: ListParams): Promise<Paginated<Judge>> {
  const { page = 1, limit = 10, search } = params;
  let query = supabase.from('judges').select('id, name', { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  const { data, count, error } = await query
    .order(search?.trim() ? 'name' : 'created_at', { ascending: Boolean(search?.trim()) })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as Pick<JudgeRow, 'id' | 'name'>[];
  return { items: rows, pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useJudgesQuery(params: ListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: judgeKeys.list(params),
    queryFn: () => fetchJudges(params),
    ...options,
  });
}

/** The emcee, else the non-emcee judge, with exactly this name ignoring case. */
export async function findJudgeByName(name: string): Promise<Judge | null> {
  const [emcees, judges] = await Promise.all([
    fetchEmceeOptions(name, 50),
    fetchJudges({ search: name, limit: 50 }),
  ]);
  const candidates = [
    ...emcees.map((emcee) => ({ id: emcee.id, name: emcee.alias })),
    ...judges.items,
  ];
  const wanted = name.trim().toLowerCase();
  return candidates.find((judge) => judge.name.trim().toLowerCase() === wanted) ?? null;
}
