import { extractYoutubeVideoId, youtubeWatchUrl } from '@battlerapph/utils';
import { useIsMutating, useMutation, useQuery } from '@tanstack/react-query';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type {
  BattleRow,
  BattleType,
  JudgingJson,
  LineRhymeTagJson,
  VerseGroupRow,
  VerseLineJson,
  VerseReferenceRow,
  VerseStatus,
} from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  createEach,
  expectRows,
  invokeFunction,
  pageRange,
  quotedContainsPattern,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type OnCreateResult,
  type Paginated,
} from './client';
import { eventKeys } from './events';
import { applySavedRecord, listFields } from './listCache';
import {
  buildSaveBattleVersesArgs,
  referencedVerseGroupIds,
  type BattleVersesSave,
} from './verse-normalization';
import { invalidateYoutubeUploads } from './youtubeUploads';

interface Ref {
  id: string;
  name: string;
}

export interface BattleEmcee {
  id: string;
  alias: string;
}

export interface Battle {
  id: string;
  name: string;
  slug: string | null;
  type: BattleType;
  promo: boolean;
  image: string | null;
  youtubeId: string | null;
  youtubeVideoUrls: string[];
  youtubeViews: number;
  youtubeLikes: number;
  hashtags: string[];
  isComplete: boolean;
  status: VerseStatus;
  verse: string | null;
  verseIsComplete: boolean;
  /** The main battle (part 1) this battle is a later part of, for early split uploads. */
  partOf: string | null;
  partNumber: number | null;
  /** The main event of its event (not the same as a main battle, which is part 1). */
  isMainEvent: boolean;
  /** Participants in battle order (the first half of a team battle is one side). */
  emcees: BattleEmcee[];
  winners: BattleEmcee[];
  /** The battle's event; its `date` is the battle's date (battles have no date of their own). */
  event: (Ref & { date: string | null; league: Ref | null }) | null;
  judging: JudgingJson[];
  createdAt: string;
  updatedAt: string;
  createdBy: { email: string } | null;
  updatedBy: { email: string } | null;
}

export type BattleSortBy =
  'createdAt' | 'updatedAt' | 'name' | 'event' | 'status' | 'date' | 'youtubeViews';

export interface BattleListParams extends ListParams<BattleSortBy> {
  isComplete?: boolean;
  verseIsComplete?: boolean;
  /** Battles with any of these statuses; leave undefined for every status. */
  statuses?: VerseStatus[];
  /** Only non-promo battles with no winner recorded yet. */
  noWinner?: boolean;
  /** Only battles with no YouTube video yet. */
  noVideo?: boolean;
  /** Only battles with a YouTube video. */
  hasVideo?: boolean;
}

export const battleKeys = {
  all: ['battles'] as const,
  list: (params: BattleListParams) => ['battles', 'list', params] as const,
  options: (search: string, limit: number) => ['battles', 'options', search, limit] as const,
  detail: (id: string) => ['battles', 'detail', id] as const,
  verses: (id: string) => ['battles', 'verses', id] as const,
  verseGroupNames: ['battles', 'verseGroupNames'] as const,
};

/** New Uploads leaves out the videos battles use, so it follows them. */
const invalidateBattles = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: battleKeys.all }),
    invalidateYoutubeUploads(),
  ]);

/** The Events page shows each event's main event, which follows its battles. */
const invalidateEvents = () => queryClient.invalidateQueries({ queryKey: eventKeys.all });

const battleListFields = (params: BattleListParams) =>
  listFields<Battle>(params, ['name', 'youtubeId'], {
    isComplete: 'isComplete',
    verseIsComplete: 'verseIsComplete',
    statuses: 'status',
    noWinner: ['winners', 'promo'],
    noVideo: ['youtubeVideoUrls', 'youtubeId'],
    hasVideo: 'youtubeId',
  });

/** After an edit, reads the one battle back and updates the cached lists with it. */
export async function refreshEditedBattle(id: string) {
  const battle = await fetchBattle(id);
  if (!battle) return invalidateBattles();
  void invalidateYoutubeUploads();
  return applySavedRecord(battleKeys.all, battle, battleListFields);
}

type BattleEmceeLink = {
  position: number;
  is_winner: boolean;
  emcee: BattleEmcee | null;
};

type BattleWithRelations = BattleRow & {
  battle_emcees: BattleEmceeLink[];
  event: (Ref & { date: string | null; league: Ref | null }) | null;
  creator: { email: string } | null;
  updater: { email: string } | null;
};

const BATTLE_SELECT = [
  'id, name, slug, type, promo, image, youtube_id, youtube_video_urls, youtube_views,',
  'youtube_likes, hashtags, is_complete, status, verse_is_complete, judging, part_of, part_number,',
  'is_main_event,',
  'created_at, updated_at,',
  'battle_emcees(position, is_winner, emcee:emcees(id, alias)),',
  'event:events(id, name, date, league:leagues(id, name)),',
  'creator:profiles!battles_created_by_fkey(email),',
  'updater:profiles!battles_updated_by_fkey(email)',
].join(' ');

const orderedLinks = (links: BattleEmceeLink[] | null | undefined) =>
  [...(links ?? [])].sort((a, b) => a.position - b.position);

const toBattle = (row: BattleWithRelations): Battle => {
  const links = orderedLinks(row.battle_emcees);
  const emceesOf = (list: BattleEmceeLink[]) =>
    list.flatMap((link) => (link.emcee ? [link.emcee] : []));
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    type: row.type,
    promo: row.promo,
    image: row.image,
    youtubeId: row.youtube_id,
    youtubeVideoUrls: row.youtube_video_urls ?? [],
    youtubeViews: Number(row.youtube_views ?? 0),
    youtubeLikes: Number(row.youtube_likes ?? 0),
    hashtags: row.hashtags ?? [],
    isComplete: row.is_complete,
    status: row.status,
    verse: row.verse,
    verseIsComplete: row.verse_is_complete,
    partOf: row.part_of ?? null,
    partNumber: row.part_number ?? null,
    isMainEvent: row.is_main_event,
    emcees: emceesOf(links),
    winners: emceesOf(links.filter((link) => link.is_winner)),
    event: row.event ?? null,
    judging: row.judging ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    createdBy: row.creator ?? null,
    updatedBy: row.updater ?? null,
  };
};

type BattleTextColumn = 'verse' | 'verses' | 'rhyme_tags';
type BattleTexts = Pick<BattleRow, 'id' | 'verse' | 'verses' | 'rhyme_tags'>;

/**
 * Lyric columns are not readable from the battles table (they are large), so
 * admins read them through `admin_battle_texts`, at most 100 battles a call.
 */
export async function fetchBattleTexts(
  ids: string[],
  columns: BattleTextColumn[]
): Promise<Map<string, Partial<BattleTexts>>> {
  if (ids.length === 0) {
    return new Map();
  }
  const rows = unwrap(
    await supabase.rpc('admin_battle_texts', { p_ids: ids }).select(['id', ...columns].join(', '))
  ) as unknown as Partial<BattleTexts>[];
  return new Map((rows ?? []).map((row) => [row.id as string, row]));
}

const withTranscripts = async (rows: BattleWithRelations[]) => {
  const texts = await fetchBattleTexts(
    rows.map((row) => row.id),
    ['verse']
  );
  return rows.map((row) => ({ ...row, verse: texts.get(row.id)?.verse ?? null }));
};

export async function fetchBattles(params: BattleListParams): Promise<Paginated<Battle>> {
  const {
    page = 1,
    limit = 10,
    search,
    isComplete,
    verseIsComplete,
    statuses,
    noWinner,
    noVideo,
    hasVideo,
  } = params;
  const order = resolveOrder(
    params,
    {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      name: 'name',
      event: 'event_id',
      status: 'status',
      youtubeViews: 'youtube_views',
      // A battle's date is its event's; PostgREST orders the rows by the to-one embed's column.
      date: 'event(date)',
    },
    'name'
  );
  // `winner_links` and `main` are extra embeds used only as anti-joins: keep battles with no
  // winner row, and drop parts whose main battle has one (a part's result is its main battle's).
  // `main:part_of(...)` embeds by column so it is the to-one (part → main) direction; its inner
  // `main_winners` join makes `main` null unless the main battle has a winner.
  const select = noWinner
    ? `${BATTLE_SELECT}, winner_links:battle_emcees(battle_id), main:part_of(id, main_winners:battle_emcees!inner(battle_id))`
    : BATTLE_SELECT;
  let query = supabase.from('battles').select(select, { count: 'exact' });
  if (noWinner) {
    query = query
      .eq('promo', false)
      .eq('winner_links.is_winner', true)
      .is('winner_links', null)
      .eq('main.main_winners.is_winner', true)
      .is('main', null);
  }
  if (noVideo) {
    query = query.eq('youtube_video_urls', '{}').is('youtube_id', null);
  }
  if (hasVideo) {
    query = query.not('youtube_id', 'is', null);
  }
  if (search?.trim()) {
    const pattern = quotedContainsPattern(search);
    query = query.or(`name.ilike.${pattern},youtube_id.ilike.${pattern}`);
  }
  if (isComplete !== undefined) {
    query = query.eq('is_complete', isComplete);
  }
  if (verseIsComplete !== undefined) {
    query = query.eq('verse_is_complete', verseIsComplete);
  }
  if (statuses?.length) {
    query = query.in('status', statuses);
  }
  const { data, count, error } = await query
    // Battles whose event has no date go last either way; `id` keeps pages stable on ties.
    .order(order.column, { ascending: order.ascending, nullsFirst: false })
    .order('id', { ascending: true })
    .range(...pageRange(page, limit));
  const rows = await withTranscripts(unwrap({ data, error }) as unknown as BattleWithRelations[]);
  return { items: rows.map(toBattle), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useBattlesQuery(params: BattleListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: battleKeys.list(params),
    queryFn: () => fetchBattles(params),
    ...options,
  });
}

export interface BattleOption {
  id: string;
  name: string;
  slug: string | null;
}

/** Light id/name list for the battle pickers (matches the name or the YouTube id). */
export async function fetchBattleOptions(search: string, limit = 20): Promise<BattleOption[]> {
  let query = supabase.from('battles').select('id, name, slug');
  if (search.trim()) {
    const pattern = quotedContainsPattern(search);
    query = query.or(`name.ilike.${pattern},youtube_id.ilike.${pattern}`);
  }
  return unwrap(
    await query
      .order(search.trim() ? 'name' : 'created_at', { ascending: Boolean(search.trim()) })
      .limit(limit)
  ) as BattleOption[];
}

export function useBattleOptionsQuery(search: string, limit = 20, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: battleKeys.options(search, limit),
    queryFn: () => fetchBattleOptions(search, limit),
    ...options,
  });
}

/**
 * Battles of one event that can be a main battle (part 1): every battle of the
 * event that is not itself a part, except `excludeId` (the battle being edited).
 */
export async function fetchEventMainBattles(
  eventId: string,
  excludeId?: string
): Promise<BattleOption[]> {
  let query = supabase
    .from('battles')
    .select('id, name, slug')
    .eq('event_id', eventId)
    .is('part_of', null);
  if (excludeId) {
    query = query.neq('id', excludeId);
  }
  return unwrap(await query.order('name')) as BattleOption[];
}

export interface BattlePartOption extends BattleOption {
  partNumber: number;
}

/** The later parts (part 2, 3, …) linked to a main battle, in part order. */
export async function fetchBattleParts(mainId: string): Promise<BattlePartOption[]> {
  const rows = unwrap(
    await supabase
      .from('battles')
      .select('id, name, slug, part_number')
      .eq('part_of', mainId)
      .order('part_number')
  ) as (BattleOption & { part_number: number })[];
  return rows.map(({ part_number, ...battle }) => ({ ...battle, partNumber: part_number }));
}

export function useBattlePartsQuery(mainId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['battles', 'parts', mainId] as const,
    queryFn: () => fetchBattleParts(mainId),
    ...options,
  });
}

export interface EventBattle {
  id: string;
  name: string;
  type: BattleType;
  promo: boolean;
  /** 2, 3, … for a later part of a battle uploaded in parts; a part cannot be the main event. */
  partNumber: number | null;
  isMainEvent: boolean;
}

/** Every battle of an event: the main event first, then by name. */
export async function fetchEventBattles(eventId: string): Promise<EventBattle[]> {
  const rows = unwrap(
    await supabase
      .from('battles')
      .select('id, name, type, promo, part_number, is_main_event')
      .eq('event_id', eventId)
      .order('is_main_event', { ascending: false })
      .order('name')
  ) as Pick<BattleRow, 'id' | 'name' | 'type' | 'promo' | 'part_number' | 'is_main_event'>[];
  return rows.map(({ part_number, is_main_event, ...battle }) => ({
    ...battle,
    partNumber: part_number,
    isMainEvent: is_main_event,
  }));
}

export function useEventBattlesQuery(eventId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['battles', 'ofEvent', eventId] as const,
    queryFn: () => fetchEventBattles(eventId),
    ...options,
  });
}

export function useEventMainBattlesQuery(
  eventId: string,
  excludeId?: string,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ['battles', 'eventMains', eventId, excludeId ?? ''] as const,
    queryFn: () => fetchEventMainBattles(eventId, excludeId),
    ...options,
  });
}

export async function fetchBattle(id: string): Promise<Battle | null> {
  const row = unwrap(
    await supabase.from('battles').select(BATTLE_SELECT).eq('id', id).maybeSingle()
  );
  if (!row) {
    return null;
  }
  const [withVerse] = await withTranscripts([row as unknown as BattleWithRelations]);
  return toBattle(withVerse);
}

export function useBattleQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({ queryKey: battleKeys.detail(id), queryFn: () => fetchBattle(id), ...options });
}

// YouTube -------------------------------------------------------------------------

/** Total views and likes of all of a battle's videos (the `youtube` edge function). */
export async function fetchYoutubeStats(videoUrls: string[]) {
  return invokeFunction<{ views: number; likes: number }>('youtube', {
    action: 'stats',
    videoUrls,
  });
}

/** Stores the video's thumbnail in the images bucket and returns its URL. */
export async function storeYoutubeThumbnail(videoUrl: string, name: string) {
  const { image } = await invokeFunction<{ image: string }>('youtube', {
    action: 'thumbnail',
    videoUrl,
    name,
  });
  return image;
}

export interface PlaylistVideo {
  id: string;
  title: string;
}

const LOOKUP_SIZE = 50;

/** Which of these YouTube videos a battle on the site already uses, in any of its links. */
export async function fetchUsedVideoIds(ids: string[]): Promise<Set<string>> {
  const used = new Set<string>();
  for (let start = 0; start < ids.length; start += LOOKUP_SIZE) {
    const group = ids.slice(start, start + LOOKUP_SIZE);
    const links = group.map((id) => `"${youtubeWatchUrl(id)}"`).join();
    const rows = unwrap(
      await supabase
        .from('battles')
        .select('youtube_id, youtube_video_urls')
        .or(`youtube_id.in.(${group.join()}),youtube_video_urls.ov.{${links}}`)
    ) as Pick<BattleRow, 'youtube_id' | 'youtube_video_urls'>[];
    for (const { youtube_id, youtube_video_urls } of rows) {
      for (const link of [youtube_id, ...youtube_video_urls]) {
        const id = extractYoutubeVideoId(link);
        if (id) used.add(id);
      }
    }
  }
  return used;
}

/** A playlist's title and videos in order, and the videos the site already has. */
export async function readPlaylist(playlistId: string) {
  const { title, videos } = await invokeFunction<{ title: string; videos: PlaylistVideo[] }>(
    'youtube',
    { action: 'playlist', playlistId }
  );
  return { title, videos, usedIds: await fetchUsedVideoIds(videos.map(({ id }) => id)) };
}

export function useReadPlaylist() {
  return useMutation({ mutationFn: readPlaylist });
}

// Saving --------------------------------------------------------------------------

export interface BattleInput {
  name: string;
  type: BattleType;
  promo: boolean;
  eventId: string | null;
  youtubeVideoUrls: string[];
  /** The video is not released yet: lets the battle be saved without links. */
  noVideoYet: boolean;
  hashtags: string[];
  isComplete: boolean;
  /** Main battle id when this battle is a later part of it; null to unlink. */
  partOf: string | null;
  partNumber: number | null;
  /** Replaces the event's current main event; left out, moving the battle clears it. */
  isMainEvent: boolean;
}

export interface SaveBattleVariables {
  /** Absent when creating. */
  id?: string;
  /** The battle columns that changed (all of them when creating). */
  input: Partial<BattleInput>;
  /** Participants in order; save_battle always replaces them. */
  emceeIds: string[];
  winnerIds: string[];
  /** The battle as it was, when updating. */
  current?: Pick<Battle, 'name' | 'youtubeVideoUrls' | 'image'>;
}

/**
 * Creates or updates a battle through `save_battle`, which checks the battle
 * rules and replaces its participants in one transaction. A new first video
 * gets a new thumbnail; the YouTube totals are refreshed on every save.
 */
export async function saveBattle({ id, input, emceeIds, winnerIds, current }: SaveBattleVariables) {
  const pBattle: Record<string, unknown> = {};
  if (input.name !== undefined) pBattle.name = input.name.trim();
  if (input.type !== undefined) pBattle.type = input.type;
  if (input.promo !== undefined) pBattle.promo = input.promo;
  if (input.eventId !== undefined) pBattle.event_id = input.eventId || null;
  if (input.youtubeVideoUrls !== undefined) {
    pBattle.youtube_video_urls = input.youtubeVideoUrls.map((url) => url.trim()).filter(Boolean);
  }
  if (input.noVideoYet !== undefined) pBattle.no_video_yet = input.noVideoYet;
  if (input.hashtags !== undefined) pBattle.hashtags = input.hashtags;
  if (input.isComplete !== undefined) pBattle.is_complete = input.isComplete;
  if (input.isMainEvent !== undefined) pBattle.is_main_event = input.isMainEvent;
  if (input.partOf !== undefined || input.partNumber !== undefined) {
    pBattle.part_of = input.partOf || null;
    pBattle.part_number = input.partOf ? (input.partNumber ?? null) : null;
  }

  const videoUrls =
    (pBattle.youtube_video_urls as string[] | undefined) ?? current?.youtubeVideoUrls ?? [];
  const firstVideo = videoUrls[0];
  const needsThumbnail =
    Boolean(firstVideo) && (!id || firstVideo !== current?.youtubeVideoUrls[0]);
  const name = input.name ?? current?.name ?? '';

  // The picture is the first video's thumbnail, so it goes with the video.
  const dropsThumbnail = !firstVideo && Boolean(current?.youtubeVideoUrls.length);

  if (needsThumbnail) {
    pBattle.image = await storeYoutubeThumbnail(firstVideo, name);
  } else if (dropsThumbnail) {
    pBattle.image = null;
    pBattle.image_blur_hash = null;
  }

  if (videoUrls.length > 0) {
    try {
      const { views, likes } = await fetchYoutubeStats(videoUrls);
      // Keep the stored totals when the lookup came back empty.
      if (views > 0 || likes > 0) {
        pBattle.youtube_views = views;
        pBattle.youtube_likes = likes;
        pBattle.youtube_stats_updated_at = new Date().toISOString();
      }
    } catch {
      // Statistics are best effort, as they were in the API.
    }
  }

  let saved: BattleRow;
  try {
    saved = unwrap(
      await supabase
        .rpc('save_battle', {
          p_id: id ?? null,
          p_battle: pBattle,
          p_emcee_ids: emceeIds,
          p_winner_ids: winnerIds,
        })
        .single()
    ) as BattleRow;
  } catch (error) {
    if (needsThumbnail) {
      void removeStoredImage(pBattle.image as string);
    }
    throw error;
  }

  if (
    id &&
    (needsThumbnail || dropsThumbnail) &&
    current?.image &&
    current.image !== pBattle.image
  ) {
    void removeStoredImage(current.image);
  }

  return saved;
}

export function useSaveBattle() {
  return useMutation({
    mutationFn: saveBattle,
    // A promo change also moves the battle's parts, and a main event change its
    // event's previous main event, so reload every list then.
    onSuccess: (_saved, { id, input }) =>
      Promise.all([
        id && input.promo === undefined && input.isMainEvent === undefined
          ? refreshEditedBattle(id)
          : invalidateBattles(),
        invalidateEvents(),
      ]),
  });
}

export interface CreateBattlesVariables {
  battles: SaveBattleVariables[];
  onResult: OnCreateResult;
}

export const createBattles = ({ battles, onResult }: CreateBattlesVariables) =>
  createEach(battles, saveBattle, onResult);

export function useCreateBattles() {
  return useMutation({
    mutationFn: createBattles,
    // Not awaited: the results are already shown, so the lists can reload behind them.
    onSettled: () => {
      void invalidateBattles();
      void invalidateEvents();
    },
  });
}

export async function deleteBattle(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('battles').delete().eq('id', id).select('id, image')),
    'delete the battle'
  );
  void removeStoredImage(rows[0].image);
}

export function useDeleteBattle() {
  return useMutation({
    mutationFn: deleteBattle,
    onSuccess: () => Promise.all([invalidateBattles(), invalidateEvents()]),
  });
}

/**
 * Single-column changes from the verses screens (publish state, the legacy
 * rich-text verse, completeness). These touch no participant, so they are a
 * plain update instead of a full `save_battle`.
 */
export interface BattleFlagsInput {
  status?: VerseStatus;
  verse?: string;
  verseIsComplete?: boolean;
  isComplete?: boolean;
  isMainEvent?: boolean;
}

/** Same rule as `save_battle_verses`: an edit never takes a published battle back to draft. */
async function statusAfterVerseSave(id: string): Promise<VerseStatus> {
  const battle = unwrap(
    await supabase.from('battles').select('status').eq('id', id).maybeSingle()
  ) as { status: VerseStatus } | null;
  return battle?.status === 'PUBLISHED' ? 'PUBLISHED' : 'IN_PROGRESS';
}

export async function updateBattleFlags(id: string, input: BattleFlagsInput) {
  const values: Record<string, unknown> = {};
  if (input.status !== undefined) values.status = input.status;
  if (input.verse !== undefined) {
    values.verse = input.verse;
    if (input.status === undefined) {
      values.status = input.verse ? await statusAfterVerseSave(id) : 'EMPTY';
    }
  }
  if (input.verseIsComplete !== undefined) values.verse_is_complete = input.verseIsComplete;
  if (input.isComplete !== undefined) values.is_complete = input.isComplete;
  if (input.isMainEvent !== undefined) values.is_main_event = input.isMainEvent;
  expectRows(
    unwrap(await supabase.from('battles').update(values).eq('id', id).select('id')),
    'update the battle'
  );
}

export function useUpdateBattleFlags() {
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: BattleFlagsInput }) =>
      updateBattleFlags(id, input),
    onSuccess: (_result, { id }) => refreshEditedBattle(id),
  });
}

/** Makes a battle its event's main event (replacing the current one), or no longer it. */
export function useSetMainEvent() {
  return useMutation({
    mutationFn: ({ id, isMainEvent }: { id: string; isMainEvent: boolean }) =>
      updateBattleFlags(id, { isMainEvent }),
    onSuccess: () => Promise.all([invalidateBattles(), invalidateEvents()]),
  });
}

// Judging ---------------------------------------------------------------------------

export interface JudgingEntryInput {
  /** emc_… or jdg_…; null creates a judge named `alias`. */
  judgeId: string | null;
  alias: string;
  content: string;
  votedFor: string[];
}

/** Replaces a battle's judging (`save_battle_judging`), creating new judges by name. */
export async function saveBattleJudging(battleId: string, judging: JudgingEntryInput[]) {
  unwrap(
    await supabase.rpc('save_battle_judging', {
      p_battle_id: battleId,
      p_judging: judging.map((entry) => ({
        judgeId: entry.judgeId,
        name: entry.alias,
        content: entry.content,
        votedFor: entry.votedFor,
      })),
    })
  );
}

export function useSaveBattleJudging() {
  return useMutation({
    mutationFn: ({ battleId, judging }: { battleId: string; judging: JudgingEntryInput[] }) =>
      saveBattleJudging(battleId, judging),
    onSuccess: async () => {
      await invalidateBattles();
      await queryClient.invalidateQueries({ queryKey: ['judges'] });
    },
  });
}

/** Display names of judges, who are either emcees (emc_) or judges (jdg_). */
export async function fetchJudgeNames(ids: string[]): Promise<Map<string, string>> {
  const emceeIds = ids.filter((id) => id.startsWith('emc_'));
  const judgeIds = ids.filter((id) => !id.startsWith('emc_'));
  const [emcees, judges] = await Promise.all([
    emceeIds.length
      ? supabase.from('emcees').select('id, alias').in('id', emceeIds)
      : Promise.resolve({ data: [], error: null }),
    judgeIds.length
      ? supabase.from('judges').select('id, name').in('id', judgeIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const names = new Map<string, string>();
  for (const row of (unwrap(emcees) ?? []) as { id: string; alias: string }[]) {
    names.set(row.id, row.alias);
  }
  for (const row of (unwrap(judges) ?? []) as { id: string; name: string }[]) {
    names.set(row.id, row.name);
  }
  return names;
}

export function useJudgeNamesQuery(ids: string[]) {
  return useQuery({
    queryKey: ['judges', 'names', ids],
    queryFn: () => fetchJudgeNames(ids),
    enabled: ids.length > 0,
  });
}

// Verses --------------------------------------------------------------------------------

export interface VerseGroup {
  id: string;
  battleId: string;
  battleName?: string | null;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  startLineUid: string | null;
  endLineUid: string | null;
  label: string | null;
  explanation: string | null;
  techniques: string[];
}

export interface VerseReference {
  id: string;
  scope: string;
  kind: string;
  lineId: number | null;
  lineUid: string | null;
  verseGroupId: string | null;
  start: number | null;
  end: number | null;
  targetLineId: number | null;
  targetLineUid: string | null;
  targetVerseGroupId: string | null;
  targetEmceeId: string | null;
  targetLeagueId: string | null;
  targetBattleId: string | null;
  targetEventId: string | null;
  externalLabel: string | null;
  externalUrl: string | null;
}

export interface BattleVerses {
  id: string;
  name: string;
  slug: string | null;
  youtubeId: string | null;
  promo: boolean;
  verseIsComplete: boolean;
  verses: VerseLineJson[];
  verseGroups: VerseGroup[];
  rhymeTags: LineRhymeTagJson[];
  references: VerseReference[];
  emcees: BattleEmcee[];
  /** Bumped by every verse save; send it back as `expectedRevision`. */
  versesRevision: number;
}

export const toVerseGroup = (
  row: VerseGroupRow & { battle?: { name: string } | null }
): VerseGroup => ({
  id: row.id,
  battleId: row.battle_id,
  battleName: row.battle?.name ?? null,
  roundNumber: row.round_number,
  speaker: row.speaker,
  startLineId: row.start_line_id,
  endLineId: row.end_line_id,
  startLineUid: row.start_line_uid,
  endLineUid: row.end_line_uid,
  label: row.label,
  explanation: row.explanation,
  techniques: row.techniques ?? [],
});

const toVerseReference = (row: VerseReferenceRow): VerseReference => ({
  id: row.id,
  scope: row.scope,
  kind: row.kind,
  lineId: row.line_id,
  lineUid: row.line_uid,
  verseGroupId: row.verse_group_id,
  start: row.start_index,
  end: row.end_index,
  targetLineId: row.target_line_id,
  targetLineUid: row.target_line_uid,
  targetVerseGroupId: row.target_verse_group_id,
  targetEmceeId: row.target_emcee_id,
  targetLeagueId: row.target_league_id,
  targetBattleId: row.target_battle_id,
  targetEventId: row.target_event_id,
  externalLabel: row.external_label,
  externalUrl: row.external_url,
});

type BattleVersesRow = Pick<
  BattleRow,
  'id' | 'name' | 'slug' | 'youtube_id' | 'promo' | 'verse_is_complete' | 'verses_revision'
> & {
  battle_emcees: BattleEmceeLink[];
  verse_groups: VerseGroupRow[];
  verse_references: VerseReferenceRow[];
};

export async function fetchBattleVerses(id: string): Promise<BattleVerses | null> {
  const row = unwrap(
    await supabase
      .from('battles')
      .select(
        'id, name, slug, youtube_id, promo, verse_is_complete, verses_revision, battle_emcees(position, is_winner, emcee:emcees(id, alias)), verse_groups(*), verse_references(*)'
      )
      .eq('id', id)
      .maybeSingle()
  ) as unknown as BattleVersesRow | null;
  if (!row) {
    return null;
  }
  const texts = (await fetchBattleTexts([row.id], ['verses', 'rhyme_tags'])).get(row.id);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    youtubeId: row.youtube_id,
    promo: row.promo,
    verseIsComplete: row.verse_is_complete,
    verses: texts?.verses ?? [],
    rhymeTags: texts?.rhyme_tags ?? [],
    verseGroups: [...(row.verse_groups ?? [])]
      .sort((a, b) => a.start_line_id - b.start_line_id || a.id.localeCompare(b.id))
      .map(toVerseGroup),
    references: (row.verse_references ?? []).map(toVerseReference),
    emcees: orderedLinks(row.battle_emcees).flatMap((link) => (link.emcee ? [link.emcee] : [])),
    versesRevision: row.verses_revision,
  };
}

export function useBattleVersesQuery(
  id: string,
  options?: { enabled?: boolean; refetchOnMount?: boolean | 'always'; staleTime?: number }
) {
  return useQuery({
    queryKey: battleKeys.verses(id),
    queryFn: () => fetchBattleVerses(id),
    ...options,
  });
}

/**
 * Normalises and validates the lines, groups, rhyme tags and references the
 * way the API did, then stores them with `save_battle_verses`.
 */
export async function saveBattleVerses(battleId: string, input: BattleVersesSave) {
  const [texts, { data: groups, error: groupsError }] = await Promise.all([
    fetchBattleTexts([battleId], ['verses']),
    supabase.from('verse_groups').select('id').eq('battle_id', battleId),
  ]);
  if (groupsError) {
    throw groupsError;
  }
  const battle = texts.get(battleId);
  if (!battle) {
    throw new Error('Battle not found.');
  }

  const targets = input.references ? referencedVerseGroupIds(input.references) : [];
  const external = targets.length
    ? ((unwrap(
        await supabase
          .from('verse_groups')
          .select('id')
          .in('id', targets)
          .neq('battle_id', battleId)
      ) ?? []) as { id: string }[])
    : [];

  const args = buildSaveBattleVersesArgs(
    battleId,
    input,
    (battle.verses ?? []) as VerseLineJson[],
    new Set(external.map((group) => group.id)),
    new Set(((groups ?? []) as { id: string }[]).map((group) => group.id))
  );

  /** The battle's new `versesRevision`. */
  return unwrap(await supabase.rpc('save_battle_verses', args)) as number;
}

const saveBattleVersesKey = ['saveBattleVerses'] as const;

/** Whether a verse save of this battle is running, also one started by a page already left. */
export function useIsSavingBattleVerses(battleId: string): boolean {
  return (
    useIsMutating({
      mutationKey: saveBattleVersesKey,
      predicate: ({ state }) =>
        (state.variables as { battleId: string } | undefined)?.battleId === battleId,
    }) > 0
  );
}

export function useSaveBattleVerses() {
  return useMutation({
    mutationKey: saveBattleVersesKey,
    mutationFn: ({ battleId, input }: { battleId: string; input: BattleVersesSave }) =>
      saveBattleVerses(battleId, input),
    onSuccess: invalidateBattles,
  });
}

/** Verse groups by label, newest first, with their battle's name (reference pickers). */
export type VerseGroupName = Pick<
  VerseGroup,
  'id' | 'battleId' | 'battleName' | 'label' | 'roundNumber' | 'speaker'
>;

/** PostgREST returns no more rows than this in one answer. */
const VERSE_GROUP_NAMES_LIMIT = 1000;

/** The verse groups of every battle, latest first, with only what it takes to find and name them. */
export async function fetchVerseGroupNames(): Promise<VerseGroupName[]> {
  const rows = unwrap(
    await supabase
      .from('verse_groups')
      .select('id, battle_id, label, round_number, speaker, battle:battles(name)')
      .order('updated_at', { ascending: false })
      .limit(VERSE_GROUP_NAMES_LIMIT)
  ) as unknown as (Pick<
    VerseGroupRow,
    'id' | 'battle_id' | 'label' | 'round_number' | 'speaker'
  > & { battle: { name: string } | null })[];

  return rows.map((row) => ({
    id: row.id,
    battleId: row.battle_id,
    battleName: row.battle?.name ?? null,
    label: row.label,
    roundNumber: row.round_number,
    speaker: row.speaker,
  }));
}

export function useVerseGroupNamesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: battleKeys.verseGroupNames,
    queryFn: fetchVerseGroupNames,
    ...options,
  });
}
