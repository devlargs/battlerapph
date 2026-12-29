// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router'
import { afterEach, expect, it, vi } from 'vitest'
import LocationDetail from './LocationDetail'

const state = vi.hoisted(() => ({ location: {} as Record<string, unknown> }))

vi.mock('#/components/ui/LastUpdatedBy', () => ({ LastUpdatedBy: () => null }))
vi.mock('#/hooks/use-locations', () => ({
  useLocationDetail: () => ({ location: state.location, events: [], stats: null }),
}))

afterEach(cleanup)

async function open(map: Record<string, unknown>) {
  state.location = { _id: 'loc_1', name: 'Tondo Covered Court', address: 'Tondo, Manila', ...map }
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <LocationDetail locationId="loc_1" /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router as never} />)
  await screen.findByRole('heading', { name: 'Events held here' })
}

it.each([null, 'http://abc.com'])('leaves no map column when the embed address is %s', async (googleEmbedUrl) => {
  await open({ googleEmbedUrl, googleMapsUrl: null })
  expect(screen.getByText('Tondo, Manila')).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'On the map' })).toBeNull()
  expect(screen.queryByRole('complementary')).toBeNull()
})

it('keeps the map column for a venue with only a link', async () => {
  await open({ googleEmbedUrl: null, googleMapsUrl: 'https://maps.app.goo.gl/abc' })
  expect(screen.getByRole('complementary')).toBeTruthy()
  expect(screen.getByRole('link', { name: /Open in Google Maps/ })).toBeTruthy()
})
