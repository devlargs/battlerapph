import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'

import { DataError, callRpc, configureData, subscribeToAuth } from '../index'

function fakeClient(result: { data?: unknown; error?: { message: string } | null }) {
  const rpc = vi.fn().mockResolvedValue({ data: result.data ?? null, error: result.error ?? null })
  return { client: { rpc } as unknown as SupabaseClient, rpc }
}

describe('configureData', () => {
  it('asks the getter for a client on every call', async () => {
    const server = fakeClient({ data: 'server' })
    const browser = fakeClient({ data: 'browser' })
    let current = server.client
    configureData({ getClient: () => current })

    await expect(callRpc('web_site_stats')).resolves.toBe('server')
    current = browser.client
    await expect(callRpc('web_site_stats')).resolves.toBe('browser')

    expect(server.rpc).toHaveBeenCalledTimes(1)
    expect(browser.rpc).toHaveBeenCalledTimes(1)
  })

  it('passes the function name and arguments through', async () => {
    const fake = fakeClient({ data: [] })
    configureData({ getClient: () => fake.client })

    await callRpc('web_event_battles', { p_event_id: 'evt_1' })

    expect(fake.rpc).toHaveBeenCalledWith('web_event_battles', { p_event_id: 'evt_1' })
  })

  it('rejects with a DataError carrying the server message', async () => {
    const fake = fakeClient({ error: { message: 'battle not found' } })
    configureData({ getClient: () => fake.client })

    const failure = callRpc('web_battle_detail', { p_handle: 'x' })

    await expect(failure).rejects.toBeInstanceOf(DataError)
    await expect(failure).rejects.toThrow('battle not found')
  })

  it('accepts a getter that resolves the client later', async () => {
    const fake = fakeClient({ data: 'late' })
    configureData({ getClient: () => Promise.resolve(fake.client) })

    await expect(callRpc('web_site_stats')).resolves.toBe('late')
  })
})

describe('subscribeToAuth', () => {
  function authClient() {
    const unsubscribe = vi.fn()
    const onAuthStateChange = vi.fn().mockReturnValue({ data: { subscription: { unsubscribe } } })
    const getSession = vi.fn().mockResolvedValue({ data: { session: { user: { id: 'user_1' } } } })
    return { client: { auth: { onAuthStateChange, getSession } } as unknown as SupabaseClient, unsubscribe, onAuthStateChange }
  }

  it('reports the current user once the client is ready', async () => {
    const fake = authClient()
    configureData({ getClient: () => Promise.resolve(fake.client) })
    const onChange = vi.fn()

    const stop = subscribeToAuth(onChange)
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith('user_1'))

    stop()
    expect(fake.unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('never listens when stopped before the client is ready', async () => {
    const fake = authClient()
    let resolve: (client: SupabaseClient) => void = () => undefined
    configureData({ getClient: () => new Promise<SupabaseClient>((r) => { resolve = r }) })
    const onChange = vi.fn()

    const stop = subscribeToAuth(onChange)
    stop()
    resolve(fake.client)
    await new Promise((r) => setTimeout(r, 0))

    expect(fake.onAuthStateChange).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })
})
