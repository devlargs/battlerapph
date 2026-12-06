import type { BattlesSortOption } from '#/services/supabase/battles'
import type { EmceesSortOption } from '#/services/supabase/emcees'
import type { EventsSortOption } from '#/services/supabase/events'

type RawSearch = Record<string, unknown>

export type BattlesSearch = {
  q: string
  page: number
  sort: BattlesSortOption
  league: string
  event: string
}

export type EmceesSearch = {
  q: string
  page: number
  sort: EmceesSortOption
}

export type EventsSearch = {
  q: string
  page: number
  sort: EventsSortOption
  league: string
}

export const BATTLES_SEARCH_DEFAULTS: BattlesSearch = {
  q: '',
  page: 1,
  sort: 'highest_viewed',
  league: '',
  event: '',
}

export const EMCEES_SEARCH_DEFAULTS: EmceesSearch = {
  q: '',
  page: 1,
  sort: 'alias_asc',
}

export const EVENTS_SEARCH_DEFAULTS: EventsSearch = {
  q: '',
  page: 1,
  sort: 'date_desc',
  league: '',
}

const EMCEES_SORTS: readonly EmceesSortOption[] = ['alias_asc', 'alias_desc']
const BATTLES_SORTS: readonly BattlesSortOption[] = ['highest_viewed', 'recent']
const EVENTS_SORTS: readonly EventsSortOption[] = [
  'date_desc',
  'date_asc',
  'name_asc',
  'name_desc',
]

export function parsePage(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 1) {
    return Math.floor(raw)
  }
  if (typeof raw === 'string' && raw !== '') {
    const parsed = Number.parseInt(raw, 10)
    if (Number.isFinite(parsed) && parsed >= 1) return parsed
  }
  return 1
}

function parseText(raw: unknown): string {
  return typeof raw === 'string' ? raw : ''
}

function parseSort<T extends string>(
  raw: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.find((option) => option === raw) ?? fallback
}

export function validateBattlesSearch(search: RawSearch): BattlesSearch {
  return {
    ...BATTLES_SEARCH_DEFAULTS,
    q: parseText(search.q),
    page: parsePage(search.page),
    sort: parseSort(search.sort, BATTLES_SORTS, BATTLES_SEARCH_DEFAULTS.sort),
  }
}

export function validateEmceesSearch(search: RawSearch): EmceesSearch {
  return {
    q: parseText(search.q),
    page: parsePage(search.page),
    sort: parseSort(search.sort, EMCEES_SORTS, EMCEES_SEARCH_DEFAULTS.sort),
  }
}

export function validateEventsSearch(search: RawSearch): EventsSearch {
  return {
    q: parseText(search.q),
    page: parsePage(search.page),
    sort: parseSort(search.sort, EVENTS_SORTS, EVENTS_SEARCH_DEFAULTS.sort),
    league: parseText(search.league),
  }
}
