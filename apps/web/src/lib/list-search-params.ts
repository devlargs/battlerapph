import type { BattlesSortOption, EmceesSortOption, EventsSortOption } from '@battlerapph/data'

type RawSearch = Record<string, unknown>

export type BattlesSearch = {
  q: string
  page: number
  sort: BattlesSortOption
  league: string
  event: string
  year: number
}

export type EmceesSearch = {
  q: string
  page: number
  sort: EmceesSortOption
  letter: string
  league: string
}

export type EventsSearch = {
  q: string
  page: number
  sort: EventsSortOption
  league: string
  year: number
}

export type TournamentsSearch = {
  league: string
  year: string
}

export type LocationsSearch = {
  q: string
}

export const LOCATIONS_SEARCH_DEFAULTS: LocationsSearch = {
  q: '',
}

export const TOURNAMENTS_SEARCH_DEFAULTS: TournamentsSearch = {
  league: '',
  year: '',
}

export const BATTLES_SEARCH_DEFAULTS: BattlesSearch = {
  q: '',
  page: 1,
  sort: 'highest_viewed',
  league: '',
  event: '',
  year: 0,
}

export const EMCEES_SEARCH_DEFAULTS: EmceesSearch = {
  q: '',
  page: 1,
  sort: 'views_desc',
  letter: '',
  league: '',
}

export const EVENTS_SEARCH_DEFAULTS: EventsSearch = {
  q: '',
  page: 1,
  sort: 'date_desc',
  league: '',
  year: 0,
}

const EMCEES_SORTS: readonly EmceesSortOption[] = [
  'views_desc',
  'alias_asc',
  'alias_desc',
]
const BATTLES_SORTS: readonly BattlesSortOption[] = ['highest_viewed', 'recent']
const EVENTS_SORTS: readonly EventsSortOption[] = [
  'date_desc',
  'date_asc',
  'views_desc',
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
  const year = Number(parseYear(search.year))
  if (year) return { ...BATTLES_SEARCH_DEFAULTS, year }

  return {
    ...BATTLES_SEARCH_DEFAULTS,
    q: parseText(search.q),
    page: parsePage(search.page),
    sort: parseSort(search.sort, BATTLES_SORTS, BATTLES_SEARCH_DEFAULTS.sort),
    league: parseText(search.league),
  }
}

function parseLetter(raw: unknown): string {
  const text = parseText(raw).toLowerCase()
  return /^([a-z]|other)$/.test(text) ? text : ''
}

export function validateEmceesSearch(search: RawSearch): EmceesSearch {
  const letter = parseLetter(search.letter)
  if (letter) return { ...EMCEES_SEARCH_DEFAULTS, letter, page: parsePage(search.page) }

  return {
    ...EMCEES_SEARCH_DEFAULTS,
    q: parseText(search.q),
    page: parsePage(search.page),
    sort: parseSort(search.sort, EMCEES_SORTS, EMCEES_SEARCH_DEFAULTS.sort),
    league: parseText(search.league),
  }
}

export function emceesOrder(input: Pick<EmceesSearch, 'sort' | 'letter'>): EmceesSortOption {
  return input.letter ? 'alias_asc' : input.sort
}

export function validateEventsSearch(search: RawSearch): EventsSearch {
  const year = Number(parseYear(search.year))
  if (year) {
    return {
      ...EVENTS_SEARCH_DEFAULTS,
      year,
      league: parseText(search.league),
      page: parsePage(search.page),
    }
  }

  return {
    ...EVENTS_SEARCH_DEFAULTS,
    q: parseText(search.q),
    page: parsePage(search.page),
    sort: parseSort(search.sort, EVENTS_SORTS, EVENTS_SEARCH_DEFAULTS.sort),
    league: parseText(search.league),
  }
}

function parseYear(raw: unknown): string {
  const text = typeof raw === 'number' ? String(raw) : typeof raw === 'string' ? raw : ''
  return /^\d{4}$/.test(text) ? text : ''
}

export function validateLocationsSearch(search: RawSearch): LocationsSearch {
  return { q: typeof search.q === 'number' ? String(search.q) : parseText(search.q) }
}

export function validateTournamentsSearch(search: RawSearch): TournamentsSearch {
  return {
    league: parseText(search.league),
    year: parseYear(search.year),
  }
}
