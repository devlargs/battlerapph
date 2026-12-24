import { useCallback, useEffect, useState } from 'react'

import {
  type FeedbackStatus,
  fetchMyFeedback,
  MY_FEEDBACK_PAGE_SIZE,
  type MyFeedbackItem,
  withdrawFeedback,
} from '@battlerapph/data'

export type MyFeedbackFilter = FeedbackStatus | 'all'
export type WithdrawOutcome = 'ok' | 'not_withdrawable' | 'network_error'

export function useMyFeedback(userId: string | null) {
  const [filter, setFilterState] = useState<MyFeedbackFilter>('all')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<MyFeedbackItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const status = filter === 'all' ? null : filter
  const totalPages = Math.max(1, Math.ceil(totalCount / MY_FEEDBACK_PAGE_SIZE))

  useEffect(() => {
    if (!userId) {
      setItems([])
      setTotalCount(0)
      setHasLoaded(false)
      return
    }
    let cancelled = false
    setIsLoading(true)
    setHasError(false)
    fetchMyFeedback({ status, offset: (page - 1) * MY_FEEDBACK_PAGE_SIZE })
      .then((result) => {
        if (cancelled) return
        const lastPage = Math.max(1, Math.ceil(result.totalCount / MY_FEEDBACK_PAGE_SIZE))
        if (result.items.length === 0 && page > lastPage) {
          setPage(lastPage)
          return
        }
        setItems(result.items)
        setTotalCount(result.totalCount)
        setHasLoaded(true)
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
  }, [userId, status, page, reloadKey])

  const setFilter = useCallback((next: MyFeedbackFilter) => {
    setFilterState(next)
    setPage(1)
    setHasLoaded(false)
  }, [])

  const withdraw = useCallback(
    async (id: string): Promise<WithdrawOutcome> => {
      const result = await withdrawFeedback(id)
      if (!result.ok) {
        if (result.reason === 'not_withdrawable') setReloadKey((key) => key + 1)
        return result.reason
      }
      if (status && status !== result.status) {
        setReloadKey((key) => key + 1)
        return 'ok'
      }
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status: result.status, updatedAt: result.updatedAt } : item,
        ),
      )
      return 'ok'
    },
    [status],
  )

  return {
    filter,
    setFilter,
    page,
    setPage,
    totalPages,
    items,
    totalCount,
    isLoading: isLoading && !hasLoaded,
    isChangingPage: isLoading && hasLoaded,
    hasError,
    retry: () => setReloadKey((key) => key + 1),
    withdraw,
  }
}
