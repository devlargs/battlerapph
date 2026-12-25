import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'

import {
  BATTLE_REVIEWS_PAGE_SIZE,
  fetchBattleReviews,
  fetchMyBattleReview,
} from '../queries/battle-reviews'

const REVIEWS_STALE_TIME = 30 * 1000

export function battleReviewsQueryKey(battleId: string) {
  return ['battle-reviews', battleId] as const
}

export function battleReviewsQueryOptions(battleId: string) {
  return infiniteQueryOptions({
    queryKey: [...battleReviewsQueryKey(battleId), 'list'] as const,
    queryFn: ({ pageParam }) => fetchBattleReviews(battleId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.length * BATTLE_REVIEWS_PAGE_SIZE
      return lastPage.items.length === BATTLE_REVIEWS_PAGE_SIZE && loaded < lastPage.total
        ? loaded
        : undefined
    },
    staleTime: REVIEWS_STALE_TIME,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}

export function myBattleReviewQueryOptions(battleId: string, userId: string | null) {
  return queryOptions({
    queryKey: [...battleReviewsQueryKey(battleId), 'mine', userId] as const,
    queryFn: () => fetchMyBattleReview(battleId),
    staleTime: REVIEWS_STALE_TIME,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  })
}
