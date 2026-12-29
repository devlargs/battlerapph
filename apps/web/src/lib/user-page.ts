import { parsePage } from '#/lib/list-search-params'
import type { SeoInput } from '#/lib/seo/head-tags'
import { SITE_NAME } from '#/lib/seo/head-tags'
import { SSR_MAX_LIST_PAGE } from '#/lib/seo/list-search'

export type UserPageSearch = { page: number }

export const USER_PAGE_SEARCH_DEFAULTS: UserPageSearch = { page: 1 }

export function validateUserPageSearch(search: Record<string, unknown>): UserPageSearch {
  return { page: Math.min(parsePage(search.page), SSR_MAX_LIST_PAGE) }
}

export function userPageSeo(username: string, page: number): SeoInput {
  const path = `/user/${encodeURIComponent(username.toLowerCase())}`
  const suffix = page > 1 ? ` (page ${page})` : ''
  return {
    title: `${username}’s feedback${suffix} | ${SITE_NAME}`,
    description: `Corrections and suggestions ${username} sent to ${SITE_NAME}, the archive of FlipTop, Motus and other Philippine battle rap leagues.`,
    canonicalPath: page > 1 ? `${path}?page=${page}` : path,
    type: 'profile',
    twitterCard: 'summary',
    noindex: true,
  }
}
