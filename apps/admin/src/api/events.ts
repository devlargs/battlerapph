import { extractYoutubePlaylistId, youtubePlaylistUrl } from '@battlerapph/utils';
import { useMutation, useQuery } from '@tanstack/react-query';
import { removeStoredImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { EventRow, EventVideoStatus } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  compact,
  containsPattern,
  createEach,
  expectRows,
  pageRange,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type OnCreateResult,
  type Paginated,
} from './client';
import { imageColumnsWithCopies, type ImageChange } from './images';
import { applySavedRecord, listFields } from './listCache';

interface NamedRef {
  id: string;
  name: string;
}

export interface Event {
  id: string;
  name: string;
  slug: string | null;
  date: string | null;
  image: string | null;
  /** The small copy of `image`; null when it has none. */
  cardImage: string | null;
  imageSource: string | null;
  isComplete: boolean;
  note: string | null;
  /** The event's YouTube playlist link; null when it has none. */
  youtubePlaylistUrl: string | null;
  league: NamedRef | null;
  location: NamedRef | null;
  /** The main event battle; only on list rows (undefined elsewhere). */
  mainEvent?: NamedRef | null;
  /** Battles of the event, one in parts counted once; only on list rows. */
  battleCount?: number;
  /** How many of those battles have a video; only on list rows. */
  videoCount?: number;
  createdAt: string;
}

export interface EventInput {
  name: string;
  /** ISO timestamp. */
  date: string | null;
  leagueId: string | null;
  locationId: string | null;
  isComplete: boolean;
  /** Shown on the event page; blank means no note. */
  note: string | null;
  /** A YouTube playlist link or id; blank means no playlist. */
  youtubePlaylistUrl: string | null;
}

/** The canonical link stored for a playlist link or id; null when blank or not a playlist. */
export function toPlaylistUrl(value: string | null | undefined): string | null {
  const id = extractYoutubePlaylistId(value);
  return id ? youtubePlaylistUrl(id) : null;
}

/** The database refuses a longer one (events_note_check). */
export const EVENT_NOTE_MAX_LENGTH = 500;

export type EventSortBy = 'createdAt' | 'name' | 'date' | 'location' | 'league';

export interface EventListParams extends ListParams<EventSortBy> {
  isComplete?: boolean;
  leagueId?: string;
  /** Only events with no main event, including events with no battles. */
  noMainEvent?: boolean;
  /** Only events in any of these states; empty or unset lists every event. */
  videoStatuses?: EventVideoStatus[];
}

export const eventKeys = {
  all: ['events'] as const,
  list: (params: EventListParams) => ['events', 'list', params] as const,
};

type EventWithRefs = EventRow & {
  league: NamedRef | null;
  location: NamedRef | null;
  /** At most one: a filtered to-many embed. */
  main_event?: NamedRef[];
  battle_count?: number;
  video_count?: number;
};

const EVENT_SELECT = '*, league:leagues(id, name), location:locations(id, name)';
// The counts are PostgREST computed columns.
const EVENT_LIST_SELECT = `${EVENT_SELECT}, main_event:battles(id, name), battle_count:event_battle_count, video_count:event_video_count`;

const toEvent = (row: EventWithRefs): Event => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  date: row.date,
  image: row.image,
  cardImage: row.card_image,
  imageSource: row.image_source,
  isComplete: row.is_complete,
  note: row.note,
  youtubePlaylistUrl: row.youtube_playlist_url,
  league: row.league ?? null,
  location: row.location ?? null,
  // Left out when not read, so a saved event keeps what its cached list row shows.
  ...(row.main_event && { mainEvent: row.main_event[0] ?? null }),
  ...(row.battle_count !== undefined && { battleCount: row.battle_count }),
  ...(row.video_count !== undefined && { videoCount: row.video_count }),
  createdAt: row.created_at,
});

export async function fetchEvents(params: EventListParams): Promise<Paginated<Event>> {
  const { page = 1, limit = 10, search, isComplete, leagueId, noMainEvent, videoStatuses } = params;
  const order = resolveOrder(
    params,
    {
      createdAt: 'created_at',
      name: 'name',
      date: 'date',
      location: 'location_id',
      league: 'league_id',
    },
    'name'
  );
  let query = supabase
    .from('events')
    .select(EVENT_LIST_SELECT, { count: 'exact' })
    .eq('main_event.is_main_event', true);
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  if (isComplete !== undefined) {
    query = query.eq('is_complete', isComplete);
  }
  if (leagueId) {
    query = query.eq('league_id', leagueId);
  }
  if (noMainEvent) {
    // Keeps the events whose filtered embed (the main event) is empty.
    query = query.is('main_event', null);
  }
  if (videoStatuses?.length) {
    query = query.in('event_video_status', videoStatuses);
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending, nullsFirst: false })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as unknown as EventWithRefs[];
  return { items: rows.map(toEvent), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useEventsQuery(params: EventListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: eventKeys.list(params),
    queryFn: () => fetchEvents(params),
    ...options,
  });
}

/** One event with its league and location, or null when it no longer exists. */
export async function fetchEvent(id: string): Promise<Event | null> {
  const row = unwrap(await supabase.from('events').select(EVENT_SELECT).eq('id', id).maybeSingle());
  return row ? toEvent(row as unknown as EventWithRefs) : null;
}

export function useEventQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...eventKeys.all, 'detail', id] as const,
    queryFn: () => fetchEvent(id),
    ...options,
  });
}

/** One event's date (ISO timestamp), or null when it has none. */
export async function fetchEventDate(id: string): Promise<string | null> {
  const row = unwrap(await supabase.from('events').select('date').eq('id', id).maybeSingle());
  return row?.date ?? null;
}

export function useEventDateQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...eventKeys.all, 'date', id] as const,
    queryFn: () => fetchEventDate(id),
    ...options,
  });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: eventKeys.all });

const eventListFields = (params: EventListParams) =>
  listFields<Event>(params, ['name'], { isComplete: 'isComplete', leagueId: 'league' });

export interface SaveEventVariables {
  id?: string;
  input: Partial<EventInput>;
  image?: ImageChange;
  currentName?: string;
  currentImage?: string | null;
}

export async function saveEvent({
  id,
  input,
  image,
  currentName,
  currentImage,
}: SaveEventVariables) {
  const { values: imageValues, removeReplaced } = await imageColumnsWithCopies(
    image,
    'event',
    input.name ?? currentName ?? '',
    id ? { id, image: currentImage } : undefined
  );
  const values = compact({
    name: input.name?.trim(),
    date: input.date === undefined ? undefined : input.date || null,
    league_id: input.leagueId === undefined ? undefined : input.leagueId || null,
    location_id: input.locationId === undefined ? undefined : input.locationId || null,
    is_complete: input.isComplete,
    note: input.note === undefined ? undefined : input.note?.trim() || null,
    youtube_playlist_url:
      input.youtubePlaylistUrl === undefined ? undefined : toPlaylistUrl(input.youtubePlaylistUrl),
    ...imageValues,
  });
  if (id) {
    const [row] = expectRows(
      unwrap(await supabase.from('events').update(values).eq('id', id).select(EVENT_SELECT)),
      'update the event'
    );
    removeReplaced();
    return toEvent(row as unknown as EventWithRefs);
  }
  return toEvent(
    unwrap(
      await supabase.from('events').insert(values).select(EVENT_SELECT).single()
    ) as unknown as EventWithRefs
  );
}

export function useSaveEvent() {
  return useMutation({
    mutationFn: saveEvent,
    onSuccess: (event, { id }) =>
      id ? applySavedRecord(eventKeys.all, event, eventListFields) : invalidate(),
  });
}

export interface CreateEventsVariables {
  events: SaveEventVariables[];
  onResult: OnCreateResult;
}

export function useCreateEvents() {
  return useMutation({
    mutationFn: ({ events, onResult }: CreateEventsVariables) =>
      createEach(events, saveEvent, onResult),
    // Not awaited: the results are already shown, so the list can reload behind them.
    onSettled: () => {
      void invalidate();
    },
  });
}

export async function deleteEvent(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('events').delete().eq('id', id).select('id, image, card_image')),
    'delete the event'
  );
  void removeStoredImage(rows[0].image);
  void removeStoredImage(rows[0].card_image);
}

export function useDeleteEvent() {
  return useMutation({ mutationFn: deleteEvent, onSuccess: invalidate });
}
