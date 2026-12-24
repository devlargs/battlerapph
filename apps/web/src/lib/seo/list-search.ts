import type { BattlesSortOption, EmceesSortOption } from '@battlerapph/data'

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

export function battlesPath(input: { sort: BattlesSortOption; page: number }): string {
  if (input.sort !== 'recent') return listCanonicalPath('/battles', input.page)
  return input.page > 1
    ? `/battles?sort=recent&page=${input.page}`
    : '/battles?sort=recent'
}

export function emceesPath(input: {
  sort: EmceesSortOption
  page: number
  letter: string
}): string {
  const params = new URLSearchParams()
  if (input.letter) params.set('letter', input.letter)
  else if (input.sort !== 'alias_asc') params.set('sort', input.sort)
  if (input.page > 1) params.set('page', String(input.page))
  const query = params.toString()
  return query ? `/emcees?${query}` : '/emcees'
}

export function isRepeatedEmceesOrder(input: { sort: EmceesSortOption; page: number }): boolean {
  return input.sort === 'alias_desc' || (input.sort === 'views_desc' && input.page > 1)
}

export function battleYearPath(year: number): string {
  return `/battles?year=${year}`
}

export function listPageTitle(title: string, page: number): string {
  return page > 1 ? `${title} | Page ${page}` : title
}
