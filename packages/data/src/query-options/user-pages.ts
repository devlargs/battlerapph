import { queryOptions } from '@tanstack/react-query'

import { fetchLastUpdatedBy, fetchUserAnnotations, fetchUserFeedback } from '../queries/user-pages'
import { apiQueryDefaults } from './defaults'

export const USER_FEEDBACK_QUERY_KEY = ['user-feedback'] as const
export const USER_ANNOTATIONS_QUERY_KEY = ['user-annotations'] as const
export const LAST_UPDATED_BY_QUERY_KEY = ['last-updated-by'] as const

// Kept briefly: a user who stops sharing expects their page to change at once.
const USER_PAGE_STALE_TIME = 10 * 1000

export function userFeedbackQueryOptions(username: string, page: number) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: [...USER_FEEDBACK_QUERY_KEY, username.toLowerCase(), page] as const,
    queryFn: () => fetchUserFeedback(username, page),
    staleTime: USER_PAGE_STALE_TIME,
  })
}

export function userAnnotationsQueryOptions(username: string, page: number) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: [...USER_ANNOTATIONS_QUERY_KEY, username.toLowerCase(), page] as const,
    queryFn: () => fetchUserAnnotations(username, page),
    staleTime: USER_PAGE_STALE_TIME,
  })
}

export function lastUpdatedByQueryOptions(recordId: string) {
  return queryOptions({
    ...apiQueryDefaults,
    queryKey: [...LAST_UPDATED_BY_QUERY_KEY, recordId] as const,
    queryFn: () => fetchLastUpdatedBy(recordId),
  })
}
