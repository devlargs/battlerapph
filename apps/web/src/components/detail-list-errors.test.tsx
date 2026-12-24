// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { configureData } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import EmceeDetail from './EmceeDetail'
import EventDetail from './EventDetail'
import LocationDetail from './LocationDetail'
import { loadMainList } from '#/services/query-options/ssr'

const DETAILS: Record<string, unknown> = {
  web_emcee_detail: { _id: 'emcee_1', slug: 'loonie', alias: 'Loonie', accolades: [], wins: 3, losses: 1 },
  web_event_detail: { _id: 'event_1', slug: 'ahon-1', name: 'Ahon 1', date: '2019-12-13T16:00:00.000Z' },
  web_location_detail: { _id: 'location_1', slug: 'tiu-theater', name: 'Tiu Theater' },
}

function renderWithFailingList(page: ReactNode, list: string) {
  const state = { isListFailing: true }
  const rpc = async (fn: string) => {
    if (fn === list && state.isListFailing) return { data: null, error: { message: 'timeout' } }
    return { data: DETAILS[fn] ?? (fn === list ? [] : null), error: null }
  }
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })

  const router = createRouter({
    routeTree: createRootRoute({ component: () => page }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return state
}

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe('detail page whose list fails in the browser', () => {
  it.each([
    ['Loonie', <EmceeDetail emceeId="loonie" />, 'web_emcee_battles', 'Could not load the battles', 'No battles logged yet'],
    ['Ahon 1', <EventDetail eventId="ahon-1" />, 'web_event_battles', 'Could not load the lineup', 'No battles logged yet'],
    ['Tiu Theater', <LocationDetail locationId="tiu-theater" />, 'web_location_events', 'Could not load the events', 'No events logged at this venue yet'],
  ])('%s keeps its page, shows the error and recovers', async (name, page, list, error, empty) => {
    const state = renderWithFailingList(page, list)

    expect(await screen.findByText(error, {}, { timeout: 4000 })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(name)
    expect(screen.queryByText(empty)).toBeNull()
    expect(screen.queryByText(/^0( |$)/)).toBeNull()

    state.isListFailing = false
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText(empty)).toBeTruthy()
    expect(screen.queryByText(error)).toBeNull()
  })

  it('does not fail the navigation', async () => {
    vi.stubEnv('SSR', false)
    const failing = { queryKey: ['list'], queryFn: () => Promise.reject(new Error('timeout')) }
    expect(await loadMainList(new QueryClient(), failing)).toEqual([])
  })
})
