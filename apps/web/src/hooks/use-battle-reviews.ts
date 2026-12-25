import { useMemo } from 'react'
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import {
  type BattleReview,
  type BattleReviewInput,
  battleReviewsQueryKey,
  battleReviewsQueryOptions,
  createBattleReview,
  deleteBattleReview,
  myBattleReviewQueryOptions,
  updateBattleReview,
} from '@battlerapph/data'
import { otherReviews } from '#/lib/battle-reviews'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation, useApiQuery } from '#/utils/query-helpers'

const ADMIN_ROLES = new Set(['admin', 'superadmin'])

export function useBattleReviews(battleId: string) {
  const userId = useAuthStore((state) => state.userId)
  const role = useAuthStore((state) => state.user?.role)
  const queryClient = useQueryClient()

  const list = useInfiniteQuery({
    ...battleReviewsQueryOptions(battleId),
    enabled: Boolean(battleId),
  })
  const mine = useApiQuery({
    ...myBattleReviewQueryOptions(battleId, userId),
    enabled: Boolean(battleId) && Boolean(userId),
  })

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: battleReviewsQueryKey(battleId) })

  const myReview: BattleReview | null = userId ? (mine.data ?? null) : null

  const save = useApiMutation({
    mutationFn: (input: BattleReviewInput) =>
      myReview ? updateBattleReview(myReview.id, input) : createBattleReview(battleId, input),
    onSettled: refresh,
  })
  const remove = useApiMutation({
    mutationFn: (reviewId: string) => deleteBattleReview(reviewId),
    onSettled: refresh,
  })

  const pages = list.data?.pages
  const others = useMemo(() => otherReviews(pages ?? [], userId), [pages, userId])
  const summary = pages?.[0]

  return {
    isSignedIn: Boolean(userId),
    isAdmin: Boolean(role && ADMIN_ROLES.has(role)),
    total: summary?.total ?? 0,
    average: summary?.average ?? null,
    others,
    myReview,
    isLoading: list.isLoading,
    isError: list.isError,
    isMineLoading: Boolean(userId) && mine.isLoading,
    retry: () => void list.refetch(),
    hasMore: Boolean(list.hasNextPage),
    isLoadingMore: list.isFetchingNextPage,
    showMore: () => void list.fetchNextPage(),
    save: (input: BattleReviewInput) => save.mutateAsync(input),
    isSaving: save.isPending,
    remove: (reviewId: string) => remove.mutateAsync(reviewId),
    removingId: remove.isPending ? (remove.variables ?? null) : null,
  }
}
