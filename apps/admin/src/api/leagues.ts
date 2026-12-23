import { useMutation, useQuery } from '@tanstack/react-query';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { LeagueRow } from '@/types/database';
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

export interface League {
  id: string;
  name: string;
  slug: string | null;
  about: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  website: string | null;
  image: string | null;
  imageSource: string | null;
  isComplete: boolean;
  founders: { id: string; alias: string }[];
  createdAt: string;
}

export interface LeagueInput {
  name: string;
  about: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  website: string | null;
  isComplete: boolean;
  /** Founder ids in display order. */
  founderIds: string[];
}

export type LeagueSortBy = 'createdAt' | 'name';

export interface LeagueListParams extends ListParams<LeagueSortBy> {
  isComplete?: boolean;
}

export const leagueKeys = {
  all: ['leagues'] as const,
  list: (params: LeagueListParams) => ['leagues', 'list', params] as const,
  detail: (id: string) => ['leagues', 'detail', id] as const,
};

type LeagueWithFounders = LeagueRow & {
  league_founders: { position: number; founder: { id: string; alias: string } | null }[];
};

const LEAGUE_SELECT = '*, league_founders(position, founder:founders(id, alias))';

const toLeague = (row: LeagueWithFounders): League => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  about: row.about,
  facebook: row.facebook,
  instagram: row.instagram,
  twitter: row.twitter,
  website: row.website,
  image: row.image,
  imageSource: row.image_source,
  isComplete: row.is_complete,
  founders: [...(row.league_founders ?? [])]
    .sort((a, b) => a.position - b.position)
    .flatMap((link) => (link.founder ? [link.founder] : [])),
  createdAt: row.created_at,
});

export async function fetchLeagues(params: LeagueListParams): Promise<Paginated<League>> {
  const { page = 1, limit = 10, search, isComplete } = params;
  const order = resolveOrder(params, { createdAt: 'created_at', name: 'name' }, 'name');
  let query = supabase.from('leagues').select(LEAGUE_SELECT, { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  if (isComplete !== undefined) {
    query = query.eq('is_complete', isComplete);
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as unknown as LeagueWithFounders[];
  return { items: rows.map(toLeague), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useLeaguesQuery(params: LeagueListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: leagueKeys.list(params),
    queryFn: () => fetchLeagues(params),
    ...options,
  });
}

export async function fetchLeague(id: string): Promise<League | null> {
  const row = unwrap(
    await supabase.from('leagues').select(LEAGUE_SELECT).eq('id', id).maybeSingle()
  );
  return row ? toLeague(row as unknown as LeagueWithFounders) : null;
}

export function useLeagueQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({ queryKey: leagueKeys.detail(id), queryFn: () => fetchLeague(id), ...options });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: leagueKeys.all });

const leagueListFields = (params: LeagueListParams) =>
  listFields<League>(params, ['name'], { isComplete: 'isComplete' });

export interface SaveLeagueVariables {
  id?: string;
  input: Partial<LeagueInput>;
  image?: ImageChange;
  currentName?: string;
  currentImage?: string | null;
}

export async function saveLeague({
  id,
  input,
  image,
  currentName,
  currentImage,
}: SaveLeagueVariables) {
  const imageValues = await imageColumns(image, 'league', input.name ?? currentName ?? '');
  const values = compact({
    name: input.name?.trim(),
    about: text(input.about),
    facebook: text(input.facebook),
    instagram: text(input.instagram),
    twitter: text(input.twitter),
    website: text(input.website),
    is_complete: input.isComplete,
    ...imageValues,
  });

  let leagueId = id;
  if (id) {
    if (Object.keys(values).length > 0) {
      expectRows(
        unwrap(await supabase.from('leagues').update(values).eq('id', id).select('id')),
        'update the league'
      );
    }
    if (imageValues && imageValues.image !== currentImage) {
      void removeStoredImage(currentImage);
    }
  } else {
    leagueId = unwrap(await supabase.from('leagues').insert(values).select('id').single())
      .id as string;
  }

  if (input.founderIds !== undefined && leagueId) {
    unwrap(
      await supabase.rpc('set_league_founders', {
        p_league_id: leagueId,
        p_founder_ids: input.founderIds,
      })
    );
  }
  return leagueId as string;
}

export function useSaveLeague() {
  return useMutation({
    mutationFn: saveLeague,
    onSuccess: async (leagueId, { id }) => {
      // Founders are saved after the league row, so read the league back once.
      const league = id ? await fetchLeague(leagueId) : null;
      return league ? applySavedRecord(leagueKeys.all, league, leagueListFields) : invalidate();
    },
  });
}

export async function deleteLeague(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('leagues').delete().eq('id', id).select('id, image')),
    'delete the league'
  );
  void removeStoredImage(rows[0].image);
}

export function useDeleteLeague() {
  return useMutation({ mutationFn: deleteLeague, onSuccess: invalidate });
}
