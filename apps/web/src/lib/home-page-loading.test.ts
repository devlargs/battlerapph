import { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { createRequestHandler, getSsrStatus } from '@tanstack/react-router/ssr/server'
import { configureData } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routeTree } from '#/routeTree.gen'

const HOME_QUERIES = [
  'web_featured_battle',
  'web_search_battles',
  'web_search_emcees',
  'web_search_events',
  'web_site_stats',
  'web_top_locations',
]

type Answer = { data: unknown; error: { message: string } | null }

function answerWith(featured: () => Promise<Answer>) {
  const calls = new Map<string, Record<string, unknown>>()
  const rpc = (fn: string, args: Record<string, unknown> = {}): Promise<Answer> => {
    calls.set(fn, args)
    return fn === 'web_featured_battle' ? featured() : Promise.resolve({ data: { hits: [] }, error: null })
  }
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })
  return calls
}

function renderHome() {
  return createRequestHandler({
    request: new Request('http://localhost/'),
    createRouter: () =>
      createRouter({ routeTree, context: { queryClient: new QueryClient() }, isServer: true }),
  })(({ router }) =>
    Response.json(
      router.state.matches.flatMap((match) => match.links ?? []),
      { status: getSsrStatus(router) },
    ),
  )
}

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://db.test')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon')
})
afterEach(() => vi.unstubAllEnvs())

describe('home page rendered on the server', () => {
  it('starts every query without waiting for the featured battle', async () => {
    let release: (answer: Answer) => void = () => {}
    const calls = answerWith(() => new Promise((resolve) => (release = resolve)))
    const response = renderHome()
    await vi.waitFor(() => expect([...calls.keys()].sort()).toEqual(HOME_QUERIES))
    release({ data: null, error: null })
    expect((await response).status).toBe(200)
  })

  it('asks only for what it shows', async () => {
    const calls = answerWith(async () => ({ data: null, error: null }))
    await renderHome()
    expect(calls.get('web_search_battles')).toMatchObject({ p_limit: 8 })
    expect(calls.get('web_search_emcees')).toMatchObject({ p_limit: 16, p_with_picture: true })
    expect(calls.get('web_search_events')).toMatchObject({ p_limit: 6 })
    expect(calls.get('web_top_locations')).toMatchObject({ p_limit: 10 })
  })

  it('still answers 200 when the featured battle fails', async () => {
    answerWith(async () => ({ data: null, error: { message: 'timeout' } }))
    expect((await renderHome()).status).toBe(200)
  })

  it('preloads the weight of its headline', async () => {
    answerWith(async () => ({ data: null, error: null }))
    expect(await (await renderHome()).json()).toContainEqual(
      expect.objectContaining({
        rel: 'preload',
        as: 'font',
        href: '/fonts/barlow-condensed-800.woff2',
        crossOrigin: 'anonymous',
      }),
    )
  })
})
