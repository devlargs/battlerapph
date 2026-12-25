// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { configureData } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, expect, it } from 'vitest'
import EventDetail from './EventDetail'

const battle = (name: string, youtubeViews: number | null) => ({
  _id: name,
  name,
  youtubeViews,
  emcees: [],
  winners: [],
})

const RESPONSES: Record<string, unknown> = {
  web_event_detail: { _id: 'event_1', slug: 'ahon-1', name: 'Ahon 1', date: '2019-12-13T16:00:00.000Z' },
  web_event_battles: [
    battle('Apoc vs Zero', null),
    battle('Batas vs Mhot', 50_000),
    battle('Loonie vs Abra', 2_000_000),
    battle('Sayadd vs Tipsy', 300_000),
  ],
}

afterEach(cleanup)

it('lists the battles of an event from most to least viewed', async () => {
  const rpc = async (fn: string) => ({ data: RESPONSES[fn] ?? null, error: null })
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <EventDetail eventId="ahon-1" /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )

  await screen.findByRole('heading', { level: 3, name: 'Loonie vs Abra' })
  expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
    'Loonie vs Abra',
    'Sayadd vs Tipsy',
    'Batas vs Mhot',
    'Apoc vs Zero',
  ])
})
