import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'

import { DataError, callRpc, configureData } from '../index'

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
})
