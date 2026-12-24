import { useCallback, useEffect, useState } from 'react'

import {
  type FeedbackStatus,
  fetchMyFeedback,
  type MyFeedbackItem,
  withdrawFeedback,
} from '@battlerapph/data'

export type MyFeedbackFilter = FeedbackStatus | 'all'
export type WithdrawOutcome = 'ok' | 'not_withdrawable' | 'network_error'

export function useMyFeedback(userId: string | null) {
  const [filter, setFilter] = useState<MyFeedbackFilter>('all')
  const [items, setItems] = useState<MyFeedbackItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const status = filter === 'all' ? null : filter

  useEffect(() => {
    if (!userId) {
      setItems([])
      setTotalCount(0)
      return
    }
    let cancelled = false
    setIsLoading(true)
    setHasError(false)
    fetchMyFeedback({ status })
      .then((page) => {
        if (cancelled) return
        setItems(page.items)
        setTotalCount(page.totalCount)
      })
      .catch(() => {
        if (!cancelled) setHasError(true)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, status, reloadKey])

  const loadMore = useCallback(async () => {
    setIsLoadingMore(true)
    try {
      const page = await fetchMyFeedback({ status, offset: items.length })
      setItems((current) => {
        const known = new Set(current.map((item) => item.id))
        return [...current, ...page.items.filter((item) => !known.has(item.id))]
      })
      setTotalCount(page.totalCount)
    } catch {
      setHasError(true)
    } finally {
      setIsLoadingMore(false)
    }
  }, [items.length, status])

  const withdraw = useCallback(
    async (id: string): Promise<WithdrawOutcome> => {
      const result = await withdrawFeedback(id)
      if (!result.ok) {
        if (result.reason === 'not_withdrawable') setReloadKey((key) => key + 1)
        return result.reason
      }
      setItems((current) =>
        status && status !== result.status
          ? current.filter((item) => item.id !== id)
          : current.map((item) =>
              item.id === id ? { ...item, status: result.status, updatedAt: result.updatedAt } : item,
            ),
      )
      if (status && status !== result.status) setTotalCount((count) => Math.max(0, count - 1))
      return 'ok'
    },
    [status],
  )

  return {
    filter,
    setFilter,
    items,
    totalCount,
    isLoading,
    isLoadingMore,
    hasError,
    hasMore: items.length < totalCount,
    loadMore,
    retry: () => setReloadKey((key) => key + 1),
    withdraw,
  }
}
