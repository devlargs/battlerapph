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

const battle = (name: string, youtubeViews: number | null, isMainEvent = false) => ({
  _id: name,
  name,
  youtubeViews,
  isMainEvent,
  emcees: [],
  winners: [],
})

const EVENT = { _id: 'event_1', slug: 'ahon-1', name: 'Ahon 1', date: '2019-12-13T16:00:00.000Z' }

afterEach(cleanup)

async function renderEvent(battles: ReturnType<typeof battle>[], note: string | null = null) {
  const responses: Record<string, unknown> = {
    web_event_detail: { ...EVENT, note },
    web_event_battles: battles,
  }
  const rpc = async (fn: string) => ({ data: responses[fn] ?? null, error: null })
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
  await screen.findByRole('heading', { level: 3, name: battles[0].name })
}

const battleNames = () =>
  screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

it('lists the battles of an event from most to least viewed', async () => {
  await renderEvent([
    battle('Apoc vs Zero', null),
    battle('Batas vs Mhot', 50_000),
    battle('Loonie vs Abra', 2_000_000),
    battle('Sayadd vs Tipsy', 300_000),
  ])

  expect(battleNames()).toEqual([
    'Loonie vs Abra',
    'Sayadd vs Tipsy',
    'Batas vs Mhot',
    'Apoc vs Zero',
  ])
  expect(screen.queryByText('Main event')).toBeNull()
})

it('labels only the main event and keeps the order by views', async () => {
  await renderEvent([battle('Batas vs Mhot', 50_000, true), battle('Loonie vs Abra', 2_000_000)])

  expect(battleNames()).toEqual(['Loonie vs Abra', 'Batas vs Mhot'])
  expect(screen.getByText('Main event').closest('li')?.textContent).toContain('Batas vs Mhot')
})

it('shows the note of an event as typed', async () => {
  await renderEvent([battle('Batas vs Mhot', 50_000)], 'Exact date unknown.\nHeld in <b>March</b> 2011.')

  expect(screen.getByText('Note').nextElementSibling?.textContent).toBe(
    'Exact date unknown.\nHeld in <b>March</b> 2011.',
  )
})

it('shows no note label for an event without a note', async () => {
  await renderEvent([battle('Batas vs Mhot', 50_000)])

  expect(screen.queryByText('Note')).toBeNull()
})

it('adds up the views of the battles of an event', async () => {
  await renderEvent([
    battle('Loonie vs Abra', 2_000_000),
    battle('Batas vs Mhot', 50_000),
    battle('Apoc vs Zero', null),
  ])

  expect(screen.getByText('YouTube views').nextElementSibling?.textContent).toBe('2,050,000')
})

it('says an event has no views yet instead of 0', async () => {
  await renderEvent([battle('Apoc vs Zero', null)])

  expect(screen.getByText('YouTube views').nextElementSibling?.textContent).toBe('None yet')
})
