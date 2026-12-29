import {
  ACCOUNT_BLOCKED_AUTH_CODE,
  isAccountBlockedResponse,
} from '@battlerapph/utils'
import type { SupabaseClient } from '@supabase/supabase-js'

const RETURN_PARAMS = ['error', 'error_code', 'error_description', 'sb']

const listeners = new Set<() => void>()
let signingOut = false

export function onAccountBlocked(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

async function signOutBlocked(auth: SupabaseClient['auth']): Promise<void> {
  if (signingOut) return
  signingOut = true
  try {
    const { data } = await auth.getSession()
    if (!data.session) return
    await auth.signOut({ scope: 'local' })
    listeners.forEach((listener) => listener())
  } finally {
    signingOut = false
  }
}

export function fetchWatchingForBlock(getAuth: () => SupabaseClient['auth']): typeof fetch {
  return async (input, init) => {
    const response = await fetch(input, init)
    if (await isAccountBlockedResponse(response)) {
      void signOutBlocked(getAuth()).catch(() => undefined)
    }
    return response
  }
}

export function takeBlockedSignInReturn(): boolean {
  const address = new URL(window.location.href)
  const fragment = new URLSearchParams(address.hash.slice(1))
  const isBlocked = [address.searchParams, fragment].some(
    (params) => params.get('error_code') === ACCOUNT_BLOCKED_AUTH_CODE,
  )
  if (!isBlocked) return false

  RETURN_PARAMS.forEach((name) => address.searchParams.delete(name))
  if (fragment.has('error_code')) address.hash = ''
  window.history.replaceState(window.history.state, '', address)
  return true
}
