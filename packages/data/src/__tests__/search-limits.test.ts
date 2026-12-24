import { QueryClient } from '@tanstack/react-query'
import type { SupabaseClient } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it } from 'vitest'

import {
  battlesSearchQueryOptions,
  configureData,
  eventsSearchQueryOptions,
  mostViewedEmceesQueryOptions,
} from '../index'

const calls: { fn: string; args: Record<string, unknown> }[] = []
let hits: Record<string, unknown>[] = []

beforeEach(() => {
  calls.length = 0
  hits = []
  const rpc = async (fn: string, args: Record<string, unknown>) => {
    calls.push({ fn, args })
    return { data: { hits, totalHits: 0, limit: 0, offset: 0 }, error: null }
  }
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })
})

const battles = { query: '', sortBy: 'highest_viewed', page: 2 } as const
const events = { query: '', sortBy: 'date_desc', page: 2 } as const

describe('search limits', () => {
  it('asks for a full page unless a limit is given', async () => {
    const client = new QueryClient()
    await client.fetchQuery(battlesSearchQueryOptions(battles))
    await client.fetchQuery(battlesSearchQueryOptions({ ...battles, limit: 8 }))
    await client.fetchQuery(eventsSearchQueryOptions(events))
    await client.fetchQuery(eventsSearchQueryOptions({ ...events, limit: 6 }))
    expect(calls.map(({ args }) => [args.p_limit, args.p_offset])).toEqual([
      [24, 24],
      [8, 8],
      [24, 24],
      [6, 6],
    ])
  })

  it('reduces the most viewed emcees to what a picture tile needs', async () => {
    const tile = { _id: 'emc_1', alias: 'Loonie', slug: 'loonie', imageSource: 'a.webp', cardImage: 'b.webp' }
    hits = [{ ...tile, firstName: 'Marlon', socials: { facebook: 'x' }, hometown: [], wins: 3 }]
    const tiles = await new QueryClient().fetchQuery(mostViewedEmceesQueryOptions(16))
    expect(tiles).toEqual([tile])
    expect(calls[0].args).toMatchObject({ p_sort: 'views_desc', p_limit: 16, p_with_picture: true })
  })
})
