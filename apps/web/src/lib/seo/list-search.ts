import type { BattlesSortOption, EmceesSortOption, EventsSortOption } from '@battlerapph/data'
import { EMCEES_SEARCH_DEFAULTS } from '#/lib/list-search-params'

export const SSR_MAX_LIST_PAGE = 500

export function shouldSsrList(input: { q: string; page: number }): boolean {
  return input.q === '' && input.page >= 1 && input.page <= SSR_MAX_LIST_PAGE
}

export function lastListPage(totalHits: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalHits / pageSize))
}

export function shouldNoindexList(input: {
  q: string
  page: number
  lastPage?: number
}): boolean {
  const lastIndexablePage = Math.min(input.lastPage ?? SSR_MAX_LIST_PAGE, SSR_MAX_LIST_PAGE)
  return input.q !== '' || input.page > lastIndexablePage
}

export function listCanonicalPath(basePath: string, page: number): string {
  return page > 1 ? `${basePath}?page=${page}` : basePath
}

export function battlesPath(input: {
  sort: BattlesSortOption
  page: number
  league?: string
}): string {
  const params = new URLSearchParams()
  if (input.league) params.set('league', input.league)
  if (input.sort === 'recent') params.set('sort', input.sort)
  if (input.page > 1) params.set('page', String(input.page))
  const query = params.toString()
  return query ? `/battles?${query}` : '/battles'
}

export function emceesPath(input: {
  sort: EmceesSortOption
  page: number
  letter: string
  league?: string
}): string {
  const params = new URLSearchParams()
  if (input.league) params.set('league', input.league)
  if (input.letter) params.set('letter', input.letter)
  else if (input.sort !== EMCEES_SEARCH_DEFAULTS.sort) params.set('sort', input.sort)
  if (input.page > 1) params.set('page', String(input.page))
  const query = params.toString()
  return query ? `/emcees?${query}` : '/emcees'
}

export function isRepeatedEmceesOrder(sort: EmceesSortOption): boolean {
  return sort !== EMCEES_SEARCH_DEFAULTS.sort
}

export function eventsPath(input: {
  sort: EventsSortOption
  page: number
  league: string
  year: number
}): string {
  const params = new URLSearchParams()
  if (input.year) params.set('year', String(input.year))
  if (input.league) params.set('league', input.league)
  if (input.sort !== 'date_desc') params.set('sort', input.sort)
  if (input.page > 1) params.set('page', String(input.page))
  const query = params.toString()
  return query ? `/events?${query}` : '/events'
}

export function eventYearPath(year: number): string {
  return eventsPath({ sort: 'date_desc', page: 1, league: '', year })
}

export function isFilteredEventsList(input: { sort: EventsSortOption; league: string }): boolean {
  return input.league !== '' || input.sort !== 'date_desc'
}

export function battleYearPath(year: number): string {
  return `/battles?year=${year}`
}

export function listPageTitle(title: string, page: number): string {
  return page > 1 ? `${title} | Page ${page}` : title
}
