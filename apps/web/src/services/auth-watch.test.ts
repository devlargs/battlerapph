// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SESSION_KEY = 'sb-db-auth-token'

const auth = vi.hoisted(() => ({ userId: null as string | null, createClient: vi.fn() }))
vi.mock('@supabase/supabase-js', () => ({ createClient: auth.createClient }))

function fakeClient() {
  const session = () => (auth.userId ? { user: { id: auth.userId } } : null)
  return {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session: session() } }),
    },
  }
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

let stop = () => {}

async function openPage(address = '/privacy') {
  window.history.replaceState(null, '', address)
  const client = await import('#/services/supabase/client')
  const { watchAuth } = await import('#/services/auth-watch')
  client.configureWebData()
  const onChange = vi.fn()
  stop = watchAuth(onChange)
  await settle()
  return { onChange, getSupabase: client.getSupabase }
}

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_SUPABASE_URL', 'https://db.test')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon')
  auth.userId = null
  auth.createClient.mockReset().mockImplementation(fakeClient)
})

afterEach(() => {
  stop()
  window.localStorage.clear()
  vi.unstubAllEnvs()
})

describe('watchAuth', () => {
  it('creates no client for a visitor who never signed in', async () => {
    await openPage()
    expect(auth.createClient).not.toHaveBeenCalled()
  })

  it('reports the user of a stored session', async () => {
    auth.userId = 'user_1'
    window.localStorage.setItem(SESSION_KEY, '{}')
    const { onChange } = await openPage()
    expect(onChange).toHaveBeenLastCalledWith('user_1')
    expect(auth.createClient.mock.calls[0][2].auth.storageKey).toBe(SESSION_KEY)
  })

  it('creates the client when the visitor returns from a provider', async () => {
    await openPage('/battles?code=abc')
    expect(auth.createClient).toHaveBeenCalledTimes(1)
  })

  it('subscribes once something else creates the client', async () => {
    const { onChange, getSupabase } = await openPage()
    auth.userId = 'user_1'
    await getSupabase()
    await settle()
    expect(onChange).toHaveBeenLastCalledWith('user_1')
    expect(auth.createClient).toHaveBeenCalledTimes(1)
  })

  it('follows a sign-in from another tab and ignores other storage changes', async () => {
    const { onChange } = await openPage()
    window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: 'dark' }))
    await settle()
    expect(auth.createClient).not.toHaveBeenCalled()

    auth.userId = 'user_1'
    window.dispatchEvent(new StorageEvent('storage', { key: SESSION_KEY, newValue: '{}' }))
    await settle()
    expect(onChange).toHaveBeenLastCalledWith('user_1')
  })

  it('still follows a sign-in after the client failed to load once', async () => {
    const { onChange, getSupabase } = await openPage()
    auth.createClient.mockImplementationOnce(() => {
      throw new Error('offline')
    })
    await expect(getSupabase()).rejects.toThrow('offline')

    auth.userId = 'user_1'
    await getSupabase()
    await settle()
    expect(onChange).toHaveBeenLastCalledWith('user_1')
  })
})
