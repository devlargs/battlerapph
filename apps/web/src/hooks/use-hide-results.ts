import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { updateHideResults, type SignedInUser } from '@battlerapph/data'
import { STORAGE } from '#/constants/storage'
import { useAuthStore } from '#/store/useAuthStore'
import { useToast } from '#/hooks/useToast'
import { HIDE_RESULTS_ATTRIBUTE, parseBrowserHideResults, shouldCarryIntoAccount } from '#/lib/hide-results'

const EVENT = 'brph:hideresultschange'

function readBrowser() {
  if (typeof window === 'undefined') return parseBrowserHideResults(null, null)
  try {
    return parseBrowserHideResults(
      window.localStorage.getItem(STORAGE.hideResults),
      window.localStorage.getItem(STORAGE.hideResultsAccount),
    )
  } catch {
    return parseBrowserHideResults(null, null)
  }
}

function markDocument() {
  document.documentElement.toggleAttribute(HIDE_RESULTS_ATTRIBUTE, readBrowser().value)
}

function writeBrowser(value: boolean, accountId: string | null) {
  try {
    window.localStorage.setItem(STORAGE.hideResults, String(value))
    if (accountId) window.localStorage.setItem(STORAGE.hideResultsAccount, accountId)
    else window.localStorage.removeItem(STORAGE.hideResultsAccount)
  } catch {
    return
  }
  markDocument()
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined') return () => {}
  const onStorage = () => {
    markDocument()
    onChange()
  }
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

function useBrowserValue() {
  return useSyncExternalStore(
    subscribe,
    () => readBrowser().value,
    () => false,
  )
}

function useApplyToAccount() {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((s) => s.setUser)

  return useCallback(
    (user: SignedInUser, value: boolean) => {
      const next = { ...user, hideResults: value }
      setUser(next)
      queryClient.setQueryData(['getUserById', user._id], next)
      writeBrowser(value, user._id)
    },
    [queryClient, setUser],
  )
}

export function useHideResults() {
  const userId = useAuthStore((s) => s.userId)
  const user = useAuthStore((s) => s.user)
  const browserValue = useBrowserValue()
  const applyToAccount = useApplyToAccount()
  const { showError } = useToast()

  const account = userId && user?._id === userId ? user : null
  const hideResults = account ? account.hideResults : browserValue

  const setHideResults = useCallback(
    (value: boolean) => {
      if (!account) {
        writeBrowser(value, null)
        return
      }
      applyToAccount(account, value)
      updateHideResults(value).catch(() => {
        const current = useAuthStore.getState().user
        if (current?._id === account._id) applyToAccount(current, !value)
        showError('Could not save this setting. Please try again.')
      })
    },
    [account, applyToAccount, showError],
  )

  return { hideResults, setHideResults, followsAccount: !!account }
}

export function useHideResultsAccountSync() {
  const userId = useAuthStore((s) => s.userId)
  const user = useAuthStore((s) => s.user)
  const applyToAccount = useApplyToAccount()
  const syncedFor = useRef<string | null>(null)

  useEffect(() => {
    if (!userId || user?._id !== userId) {
      syncedFor.current = null
      return
    }
    if (syncedFor.current === userId) return
    syncedFor.current = userId

    if (shouldCarryIntoAccount(readBrowser(), user.hideResults)) {
      applyToAccount(user, true)
      updateHideResults(true).catch(() => writeBrowser(true, null))
      return
    }
    writeBrowser(user.hideResults, user._id)
  }, [userId, user, applyToAccount])
}
