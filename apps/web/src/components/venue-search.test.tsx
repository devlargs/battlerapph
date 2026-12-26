// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  stripSearchParams,
} from '@tanstack/react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { LOCATIONS_SEARCH_DEFAULTS, validateLocationsSearch } from '#/lib/list-search-params'
import Locations from './Locations'

const venue = (name: string, region: string, address: string) => ({
  _id: name,
  name,
  region,
  address,
  eventCount: 1,
})

const venues = [
  venue('B-Side', 'National Capital Region', 'Makati City'),
  venue('Apollo Sports Bar', 'Central Visayas', 'Mandaue City'),
  venue('Acacia Hall', 'Central Visayas', 'Cebu City'),
]

vi.mock('#/hooks/use-locations', () => ({ useLocations: () => ({ data: { locations: venues } }) }))

const names = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Search venues' })
const type = (value: string) => fireEvent.change(field(), { target: { value } })
const settle = () => act(() => vi.advanceTimersByTimeAsync(400))

async function open(address: string) {
  const root = createRootRoute()
  const app = createRoute({ getParentRoute: () => root, id: '_app' })
  const list = createRoute({
    getParentRoute: () => app,
    path: '/locations/',
    validateSearch: validateLocationsSearch,
    search: { middlewares: [stripSearchParams(LOCATIONS_SEARCH_DEFAULTS)] },
    component: Locations,
  })
  const router = createRouter({
    routeTree: root.addChildren([app.addChildren([list])]),
    history: createMemoryHistory({ initialEntries: [address] }),
  })
  render(<RouterProvider router={router as never} />)
  await settle()
  return router
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('scrollTo', () => {})
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('narrows the list while typing and keeps the search in the address', async () => {
  const router = await open('/locations')
  expect(names()).toEqual(['Acacia Hall', 'Apollo Sports Bar', 'B-Side'])

  type('makati')
  expect(names()).toEqual(['B-Side'])
  await settle()
  expect(router.state.location.search).toEqual({ q: 'makati' })
})

it('keeps a space typed between two words', async () => {
  await open('/locations')
  type('apollo ')
  await settle()
  expect(field().value).toBe('apollo ')
})

it('opens a shared search and keeps it in the region links', async () => {
  await open('/locations?q=city')
  expect(field().value).toBe('city')
  const link = screen.getByRole('link', { name: /Central Visayas/ })
  expect(link.getAttribute('href')).toBe('/locations?q=city#central-visayas')
})

it('clears a search that finds nothing', async () => {
  const router = await open('/locations?q=zzzz')
  expect(screen.getByText('No venues match “zzzz”')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
  expect(names()).toHaveLength(3)
  await settle()
  expect(router.state.location.href).toBe('/locations')
})
