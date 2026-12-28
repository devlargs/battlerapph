// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { type AccoladeTournament, configureData } from '@battlerapph/data'
import type { SupabaseClient } from '@supabase/supabase-js'
import { afterEach, describe, expect, it } from 'vitest'
import EmceeDetail from './EmceeDetail'

function renderEmcee(accolades: string[], accoladeTournaments?: AccoladeTournament[]) {
  const emcee = { _id: 'emcee_1', slug: 'batas', alias: 'Batas', accolades, accoladeTournaments, wins: 3, losses: 1 }
  const rpc = async (fn: string) => ({ data: fn === 'web_emcee_detail' ? emcee : [], error: null })
  configureData({ getClient: () => ({ rpc }) as unknown as SupabaseClient })
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <EmceeDetail emceeId="batas" /> }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

afterEach(cleanup)

describe('accolade badges', () => {
  it('shows one badge per accolade, in order', async () => {
    const accolades = ['🏆 Isabuhay 2014 Champion', '🏆 Isabuhay 2015 Champion']
    renderEmcee(accolades)
    const list = await screen.findByRole('list', { name: 'Accolades' })
    expect(within(list).getAllByRole('listitem').map((item) => item.textContent)).toEqual(accolades)
  })

  it('links only the accolades that a tournament gave', async () => {
    renderEmcee(
      ['Hall of Fame', '🥈 Dos Por Dos Squared Finalist'],
      [{ accolade: '🥈 Dos Por Dos Squared Finalist', _id: 'trn_1', slug: 'dos-por-dos-squared' }],
    )
    const list = await screen.findByRole('list', { name: 'Accolades' })
    const links = within(list).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['🥈 Dos Por Dos Squared Finalist', '/tournaments/dos-por-dos-squared'],
    ])
    expect(within(list).getByText('Hall of Fame')).toBeTruthy()
  })

  it('shows nothing for an emcee without accolades', async () => {
    renderEmcee([])
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('list', { name: 'Accolades' })).toBeNull()
  })
})
