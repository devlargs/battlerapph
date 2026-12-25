import { subscribeToAuth } from '@battlerapph/data'
import { getSupabase, hasStoredSession, onBrowserClient, sessionStorageKey } from '#/services/supabase/client'

function isSignInReturn(): boolean {
  return new URLSearchParams(window.location.search).has('code')
}

function startClient(): void {
  void getSupabase().catch(() => undefined)
}

export function watchAuth(onChange: (userId: string | null) => void): () => void {
  let unsubscribe = () => {}
  const stopWaiting = onBrowserClient(() => {
    unsubscribe()
    unsubscribe = subscribeToAuth(onChange)
  })

  const startWhenAnotherTabSignsIn = (event: StorageEvent) => {
    if (event.newValue && event.key === sessionStorageKey()) startClient()
  }
  window.addEventListener('storage', startWhenAnotherTabSignsIn)

  if (hasStoredSession() || isSignInReturn()) startClient()

  return () => {
    window.removeEventListener('storage', startWhenAnotherTabSignsIn)
    stopWaiting()
    unsubscribe()
  }
}
