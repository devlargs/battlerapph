import { parsePage } from '#/lib/list-search-params'
import type { SeoInput } from '#/lib/seo/head-tags'
import { SITE_NAME } from '#/lib/seo/head-tags'
import { SSR_MAX_LIST_PAGE } from '#/lib/seo/list-search'

export type UserPageSearch = { page: number; annotations: number }

export const USER_PAGE_SEARCH_DEFAULTS: UserPageSearch = { page: 1, annotations: 1 }

export function validateUserPageSearch(search: Record<string, unknown>): UserPageSearch {
  return {
    page: Math.min(parsePage(search.page), SSR_MAX_LIST_PAGE),
    annotations: Math.min(parsePage(search.annotations), SSR_MAX_LIST_PAGE),
  }
}

export function formatProps(props: number): string {
  return `${props < 0 ? '−' : ''}${Math.abs(props).toLocaleString('en-US')}`
}

export function userPageSeo(username: string, { page, annotations }: UserPageSearch): SeoInput {
  const path = `/user/${encodeURIComponent(username.toLowerCase())}`
  const query = [
    page > 1 ? `page=${page}` : '',
    annotations > 1 ? `annotations=${annotations}` : '',
  ].filter(Boolean)
  const latest = Math.max(page, annotations)
  const suffix = latest > 1 ? ` (page ${latest})` : ''
  return {
    title: `${username}’s annotations and feedback${suffix} | ${SITE_NAME}`,
    description: `Lines ${username} explained and corrections they sent to ${SITE_NAME}, the archive of FlipTop, Motus and other Philippine battle rap leagues.`,
    canonicalPath: query.length > 0 ? `${path}?${query.join('&')}` : path,
    type: 'profile',
    twitterCard: 'summary',
    noindex: true,
  }
}
