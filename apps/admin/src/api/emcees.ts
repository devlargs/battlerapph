import type { BattleType } from '@battlerapph/utils';
import { useMutation, useQuery } from '@tanstack/react-query';
import { regionIdForProvince } from '@/constants/philippines';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { EmceeRow, Hometown } from '@/types/database';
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
import { imageColumnsWithCopies, type ImageChange } from './images';
import { applySavedRecord, listFields } from './listCache';

export interface Emcee {
  id: string;
  alias: string;
  slug: string | null;
  firstName: string | null;
  lastName: string | null;
  shortDescription: string | null;
  longDescription: string | null;
  otherAliases: string[];
  accolades: string[];
  hometown: Hometown[];
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  youtube: string | null;
  spotify: string | null;
  image: string | null;
  imageSource: string | null;
  isComplete: boolean;
  createdAt: string;
}

export interface EmceeRecord {
  wins: number;
  losses: number;
  winRate: number;
}

export type EmceeListItem = Emcee & EmceeRecord & { battleCount: number; totalViews: number };

export interface EmceeInput {
  alias: string;
  firstName: string | null;
  lastName: string | null;
  shortDescription: string | null;
  longDescription: string | null;
  otherAliases: string[];
  accolades: string[];
  /** Region is filled in from the province. */
  hometown: { city?: string | null; province: string }[];
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  youtube: string | null;
  spotify: string | null;
  isComplete: boolean;
}

export type EmceeSortBy =
  | 'createdAt'
  | 'alias'
  | 'firstName'
  | 'lastName'
  | 'accolades'
  | 'image'
  | 'battleCount'
  | 'totalViews';

export interface EmceeListParams extends ListParams<EmceeSortBy> {
  isComplete?: boolean;
  /** Only emcees whose Image cell is empty: no stored picture and no source link. */
  noPicture?: boolean;
  /** Only emcees missing a first name, a last name or both. */
  noName?: boolean;
  /** Only emcees with none of the social links. */
  noSocials?: boolean;
}

const SOCIAL_FIELDS = ['facebook', 'instagram', 'twitter', 'youtube', 'spotify'] as const;

export interface EmceeOption {
  id: string;
  alias: string;
}

export const emceeKeys = {
  all: ['emcees'] as const,
  list: (params: EmceeListParams) => ['emcees', 'list', params] as const,
  options: (search: string, limit: number) => ['emcees', 'options', search, limit] as const,
  directory: () => ['emcees', 'directory'] as const,
  byIds: (ids: string[]) => ['emcees', 'byIds', ids] as const,
  detail: (id: string) => ['emcees', 'detail', id] as const,
  history: (id: string) => ['emcees', 'history', id] as const,
};

export const toEmcee = (row: EmceeRow): Emcee => ({
  id: row.id,
  alias: row.alias,
  slug: row.slug,
  firstName: row.first_name,
  lastName: row.last_name,
  shortDescription: row.short_description,
  longDescription: row.long_description,
  otherAliases: row.other_aliases ?? [],
  accolades: row.accolades ?? [],
  hometown: row.hometown ?? [],
  facebook: row.facebook,
  instagram: row.instagram,
  twitter: row.twitter,
  youtube: row.youtube,
  spotify: row.spotify,
  image: row.image,
  imageSource: row.image_source,
  isComplete: row.is_complete,
  createdAt: row.created_at,
});

/** Wins, losses and win rate of many emcees at once (FlipTop one-on-one battles with a winner). */
export async function fetchEmceeRecords(ids: string[]): Promise<Map<string, EmceeRecord>> {
  if (ids.length === 0) {
    return new Map();
  }
  const rows = unwrap(await supabase.rpc('emcee_records', { p_emcee_ids: ids })) as {
    emcee_id: string;
    wins: number;
    losses: number;
    win_rate: number;
  }[];
  return new Map(
    rows.map((row) => [
      row.emcee_id,
      { wins: Number(row.wins), losses: Number(row.losses), winRate: Number(row.win_rate) },
    ])
  );
}

export async function fetchEmcees(params: EmceeListParams): Promise<Paginated<EmceeListItem>> {
  const { page = 1, limit = 10, search, isComplete, noPicture, noName, noSocials } = params;
  const order = resolveOrder(
    params,
    {
      createdAt: 'created_at',
      alias: 'alias',
      firstName: 'first_name',
      lastName: 'last_name',
      // PostgREST computed column: how many accolades, each counting as one.
      accolades: 'emcee_accolade_count',
      image: 'image',
      // PostgREST computed column: every battle, a battle in parts counted once.
      battleCount: 'emcee_battle_count',
      // PostgREST computed column: YouTube views of those battles, every part included.
      totalViews: 'emcee_total_views',
    },
    'alias'
  );
  let query = supabase
    .from('emcees')
    .select('*, battle_count:emcee_battle_count, total_views:emcee_total_views', {
      count: 'exact',
    });
  if (search?.trim()) {
    query = query.ilike('alias', containsPattern(search));
  }
  if (isComplete !== undefined) {
    query = query.eq('is_complete', isComplete);
  }
  if (noPicture) {
    query = query.or('image.is.null,image.eq.').or('image_source.is.null,image_source.eq.');
  }
  if (noName) {
    query = query.or('first_name.is.null,first_name.eq.,last_name.is.null,last_name.eq.');
  }
  if (noSocials) {
    for (const field of SOCIAL_FIELDS) {
      query = query.or(`${field}.is.null,${field}.eq.`);
    }
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending, nullsFirst: false })
    .order('alias', { ascending: true })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as (EmceeRow & {
    battle_count: number | null;
    total_views: number | null;
  })[];
  const records = await fetchEmceeRecords(rows.map((row) => row.id));
  return {
    items: rows.map((row) => ({
      ...toEmcee(row),
      battleCount: Number(row.battle_count ?? 0),
      totalViews: Number(row.total_views ?? 0),
      ...(records.get(row.id) ?? { wins: 0, losses: 0, winRate: 0 }),
    })),
    pageInfo: toPageInfo(count ?? 0, page, limit),
  };
}

export function useEmceesQuery(params: EmceeListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: emceeKeys.list(params),
    queryFn: () => fetchEmcees(params),
    ...options,
  });
}

/** Light id/alias list for the emcee pickers. */
export async function fetchEmceeOptions(search: string, limit = 20): Promise<EmceeOption[]> {
  let query = supabase.from('emcees').select('id, alias');
  if (search.trim()) {
    query = query.ilike('alias', containsPattern(search));
  }
  return unwrap(await query.order('alias', { ascending: true }).limit(limit)) as EmceeOption[];
}

export function useEmceeOptionsQuery(search: string, limit = 20, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: emceeKeys.options(search, limit),
    queryFn: () => fetchEmceeOptions(search, limit),
    ...options,
  });
}

export interface EmceeDirectoryEntry extends EmceeOption {
  otherAliases: string[];
}

const DIRECTORY_PAGE_SIZE = 1000;

/** Every emcee with every alias, for matching typed names without a request per name. */
export async function fetchEmceeDirectory(): Promise<EmceeDirectoryEntry[]> {
  const entries: EmceeDirectoryEntry[] = [];
  for (let page = 1; ; page += 1) {
    const rows = unwrap(
      await supabase
        .from('emcees')
        .select('id, alias, other_aliases')
        .order('alias', { ascending: true })
        .order('id', { ascending: true })
        .range(...pageRange(page, DIRECTORY_PAGE_SIZE))
    ) as Pick<EmceeRow, 'id' | 'alias' | 'other_aliases'>[];
    entries.push(
      ...rows.map(({ id, alias, other_aliases }) => ({
        id,
        alias,
        otherAliases: other_aliases ?? [],
      }))
    );
    if (rows.length < DIRECTORY_PAGE_SIZE) {
      return entries;
    }
  }
}

export function useEmceeDirectoryQuery() {
  return useQuery({ queryKey: emceeKeys.directory(), queryFn: fetchEmceeDirectory });
}

export async function fetchEmceesByIds(ids: string[]): Promise<EmceeOption[]> {
  if (ids.length === 0) {
    return [];
  }
  const rows = unwrap(
    await supabase.from('emcees').select('id, alias').in('id', ids)
  ) as EmceeOption[];
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
}

export function useEmceesByIdsQuery(ids: string[], options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: emceeKeys.byIds(ids),
    queryFn: () => fetchEmceesByIds(ids),
    ...options,
  });
}

export async function fetchEmcee(id: string): Promise<Emcee | null> {
  const row = unwrap(await supabase.from('emcees').select('*').eq('id', id).maybeSingle());
  return row ? toEmcee(row as EmceeRow) : null;
}

export function useEmceeQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({ queryKey: emceeKeys.detail(id), queryFn: () => fetchEmcee(id), ...options });
}

/** One battle of an emcee's history, as the website lists it (`web_emcee_battles`). */
export interface EmceeHistoryBattle {
  name: string;
  type?: BattleType | null;
  promo: boolean;
  winners?: Array<{ _id: string }> | null;
  event?: { name: string; date?: string | null; league?: { name: string } | null } | null;
}

export async function fetchEmceeHistory(id: string): Promise<EmceeHistoryBattle[]> {
  const battles = unwrap(await supabase.rpc('web_emcee_battles', { p_emcee_id: id }));
  return (battles ?? []) as EmceeHistoryBattle[];
}

export function useEmceeHistoryQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: emceeKeys.history(id),
    queryFn: () => fetchEmceeHistory(id),
    ...options,
  });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: emceeKeys.all });

export const emceeListFields = (params: EmceeListParams) =>
  listFields<Emcee>(params, ['alias'], {
    isComplete: 'isComplete',
    noPicture: ['image', 'imageSource'],
    noName: ['firstName', 'lastName'],
    noSocials: [...SOCIAL_FIELDS],
  });

export interface SaveEmceeVariables {
  id?: string;
  input: Partial<EmceeInput>;
  image?: ImageChange;
  currentName?: string;
  currentImage?: string | null;
}

export async function saveEmcee({
  id,
  input,
  image,
  currentName,
  currentImage,
}: SaveEmceeVariables) {
  const { values: imageValues, removeReplaced } = await imageColumnsWithCopies(
    image,
    'emcee',
    input.alias ?? currentName ?? '',
    id ? { id, image: currentImage } : undefined
  );
  const values = compact({
    alias: input.alias?.trim(),
    first_name: text(input.firstName),
    last_name: text(input.lastName),
    short_description: text(input.shortDescription),
    long_description: text(input.longDescription),
    other_aliases: input.otherAliases?.map((alias) => alias.trim()).filter(Boolean),
    accolades: input.accolades?.map((accolade) => accolade.trim()).filter(Boolean),
    hometown: input.hometown?.map((place): Hometown => ({
      city: place.city?.trim() || null,
      province: place.province,
      region: regionIdForProvince(place.province),
    })),
    facebook: text(input.facebook),
    instagram: text(input.instagram),
    twitter: text(input.twitter),
    youtube: text(input.youtube),
    spotify: text(input.spotify),
    is_complete: input.isComplete,
    ...imageValues,
  });
  if (id) {
    const [row] = expectRows(
      unwrap(await supabase.from('emcees').update(values).eq('id', id).select('*')),
      'update the emcee'
    );
    removeReplaced();
    return toEmcee(row as EmceeRow);
  }
  return toEmcee(
    unwrap(await supabase.from('emcees').insert(values).select('*').single()) as EmceeRow
  );
}

export function useSaveEmcee() {
  return useMutation({
    mutationFn: saveEmcee,
    onSuccess: (emcee, { id }) => {
      if (id) return applySavedRecord(emceeKeys.all, emcee, emceeListFields);
      // The new emcee is known at once, even if the refetch below fails.
      queryClient.setQueryData<EmceeDirectoryEntry[]>(emceeKeys.directory(), (directory) =>
        directory?.concat({ id: emcee.id, alias: emcee.alias, otherAliases: emcee.otherAliases })
      );
      return invalidate();
    },
  });
}

export async function deleteEmcee(id: string) {
  const rows = expectRows(
    unwrap(
      await supabase
        .from('emcees')
        .delete()
        .eq('id', id)
        .select('id, image, card_image, face_image')
    ),
    'delete the emcee'
  );
  void removeStoredImage(rows[0].image);
  void removeStoredImage(rows[0].card_image);
  void removeStoredImage(rows[0].face_image);
}

export function useDeleteEmcee() {
  return useMutation({ mutationFn: deleteEmcee, onSuccess: invalidate });
}
