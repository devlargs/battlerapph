import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'

import {
  configureData,
  DataError,
  queryRandomEmceeNames,
  randomEmceeNamesQueryOptions,
} from '../index'

function fakeClient(result: { data?: unknown; error?: { message: string } }) {
  const rpc = vi.fn().mockResolvedValue({ data: result.data ?? null, error: result.error ?? null })
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })
  return rpc
}

describe('queryRandomEmceeNames', () => {
  it('asks for 24 names by default', async () => {
    const rpc = fakeClient({ data: ['Range', 'Abra'] })
    expect(await queryRandomEmceeNames()).toEqual(['Range', 'Abra'])
    expect(rpc).toHaveBeenCalledWith('web_random_emcees', { p_limit: 24 })
  })

  it('returns an empty list when the server returns nothing', async () => {
    fakeClient({ data: null })
    expect(await queryRandomEmceeNames(5)).toEqual([])
  })

  it('rejects with DataError on failure', async () => {
    fakeClient({ error: { message: 'boom' } })
    await expect(queryRandomEmceeNames()).rejects.toBeInstanceOf(DataError)
  })

  it('draws a new sample on every mount', () => {
    const options = randomEmceeNamesQueryOptions()
    expect(options.staleTime).toBe(0)
    expect(options.refetchOnMount).toBe('always')
    expect(options.queryKey).toEqual(['emcees', 'random-names', 24])
  })
})
