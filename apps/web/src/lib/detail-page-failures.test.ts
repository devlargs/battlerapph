import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { createRequestHandler, getSsrStatus } from '@tanstack/react-router/ssr/server'
import { configureData } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { routeTree } from '#/routeTree.gen'

const ANSWERS: Record<string, unknown> = {
  web_emcee_detail: { _id: 'emcee_1', slug: 'loonie', alias: 'Loonie', accolades: [], hometown: [], otherAliases: [], wins: 3, losses: 1 },
  web_event_detail: {
    _id: 'event_1',
    slug: 'ahon-1',
    name: 'Ahon 1',
    date: '2019-12-13T16:00:00.000Z',
    location: { _id: 'location_1', slug: 'tiu-theater', name: 'Tiu Theater' },
  },
  web_location_detail: { _id: 'location_1', slug: 'tiu-theater', name: 'Tiu Theater' },
  web_emcee_battles: [],
  web_event_battles: [],
  web_location_events: [],
}

function failOnly(isFailing: (fn: string) => boolean) {
  const rpc = async (fn: string) =>
    isFailing(fn)
      ? { data: null, error: { message: 'canceling statement due to statement timeout' } }
      : { data: ANSWERS[fn] ?? null, error: null }
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })
}

async function serverStatus(path: string) {
  const handleRequest = createRequestHandler({
    request: new Request(`http://localhost${path}`),
    createRouter: () =>
      createRouter({ routeTree, context: { queryClient: new QueryClient() }, isServer: true }),
  })
  const response = await handleRequest(
    ({ router }) => new Response(null, { status: getSsrStatus(router) }),
  )
  return response.status
}

const PAGES = [
  ['/emcees/loonie', 'web_emcee_detail', 'web_emcee_battles'],
  ['/events/ahon-1', 'web_event_detail', 'web_event_battles'],
  ['/locations/tiu-theater', 'web_location_detail', 'web_location_events'],
] as const

describe('detail page rendered on the server', () => {
  it.each(PAGES)('%s answers 500 when only its main list fails', async (path, _, list) => {
    failOnly((fn) => fn === list)
    expect(await serverStatus(path)).toBe(500)
  })

  it.each(PAGES)('%s answers 200 when every optional part fails', async (path, detail, list) => {
    failOnly((fn) => fn !== detail && fn !== list)
    expect(await serverStatus(path)).toBe(200)
  })
})
