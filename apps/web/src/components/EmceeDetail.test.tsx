// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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
import { STORAGE } from '#/constants/storage'
import EmceeDetail from './EmceeDetail'

const battles = [
  {
    _id: 'btl_1',
    name: 'Batas vs Sinio',
    type: 'ONE_VS_ONE',
    promo: false,
    emcees: [{ _id: 'emcee_1', alias: 'Batas' }, { _id: 'emcee_2', alias: 'Sinio' }],
    winners: [{ _id: 'emcee_2', alias: 'Sinio' }],
    event: { _id: 'evt_1', name: 'Ahon 4', date: '2013-11-08T16:00:00.000Z', league: { _id: 'lg_1', name: 'FlipTop' } },
  },
]

function renderEmcee(accolades: string[], accoladeTournaments?: AccoladeTournament[], history: unknown[] | null = []) {
  const emcee = { _id: 'emcee_1', slug: 'batas', alias: 'Batas', accolades, accoladeTournaments, wins: 3, losses: 1 }
  const rpc = async (fn: string) => {
    if (fn === 'web_emcee_detail') return { data: emcee, error: null }
    return history ? { data: history, error: null } : new Promise<never>(() => {})
  }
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

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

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

describe('hidden results', () => {
  it('shows outcomes and records with no notice when the setting is off', async () => {
    renderEmcee([], undefined, battles)
    const badge = await screen.findByTitle('Lost')
    expect(badge.classList).toContain('result-line')
    expect(screen.getByRole('heading', { name: 'Records by format' }).closest('section')?.classList).toContain('result-line')
    expect(screen.queryByText('Results are hidden.')).toBeNull()
  })

  it('hides outcomes and records until they are revealed', async () => {
    window.localStorage.setItem(STORAGE.hideResults, 'true')
    const promo = { ...battles[0], _id: 'btl_2', promo: true, winners: [] }
    renderEmcee([], undefined, [...battles, promo])
    const reveal = await screen.findByRole('button', { name: 'Reveal results' })
    expect(screen.queryByTitle('Lost')).toBeNull()
    expect(screen.queryByTitle('Draw')).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Records by format' })).toBeNull()

    fireEvent.click(reveal)
    expect(screen.getByTitle('Lost').classList).not.toContain('result-line')
    expect(screen.getByTitle('Draw')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Records by format' }).closest('section')?.classList).not.toContain('result-line')
  })

  it('has no notice when there is no outcome to hide', async () => {
    window.localStorage.setItem(STORAGE.hideResults, 'true')
    renderEmcee([], undefined, [{ ...battles[0], winners: [] }])
    const heading = await screen.findByRole('heading', { name: 'Records by format' })
    expect(heading.closest('section')?.classList).not.toContain('result-line')
    expect(screen.queryByText('Results are hidden.')).toBeNull()
  })
})

describe('battle history correction', () => {
  it('opens the form with a missing battle picked and the listed battles to choose from', async () => {
    renderEmcee([], undefined, battles)
    const heading = await screen.findByRole('heading', { name: /^Battle history/ })
    const head = within(heading.parentElement as HTMLElement)
    fireEvent.click(await head.findByRole('button', { name: 'Suggest a correction' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Suggest a correction' }))
    const select = dialog.getByLabelText('Which battle?') as HTMLSelectElement
    expect([...select.options].map((option) => option.text)).toEqual([
      'A missing battle',
      'vs Sinio · Ahon 4 · Nov 09, 2013',
      'Something else',
    ])
    expect(dialog.getByText('1 battle listed')).toBeTruthy()
  })

  it('is not offered while the history is loading', async () => {
    renderEmcee([], undefined, null)
    const heading = await screen.findByRole('heading', { name: /^Battle history/ })
    const head = within(heading.parentElement as HTMLElement)
    expect(head.queryByRole('button', { name: 'Suggest a correction' })).toBeNull()
  })
})

describe('battle history opponent links', () => {
  const event = { _id: 'evt_2', name: 'Ahon 10', date: '2019-12-13T16:00:00.000Z', league: { _id: 'lg_1', name: 'FlipTop' } }

  it('links every opponent of a Royal Rumble', async () => {
    renderEmcee([], undefined, [
      {
        _id: 'btl_rr',
        name: 'Royal Rumble',
        type: 'ROYAL_RUMBLE',
        promo: false,
        emcees: [
          { _id: 'emcee_1', alias: 'Batas' },
          { _id: 'emcee_3', slug: 'lhipkram', alias: 'Lhipkram' },
          { _id: 'emcee_4', slug: 'm-zhayt', alias: 'M Zhayt' },
          { _id: 'emcee_5', alias: 'Romano' },
        ],
        winners: [{ _id: 'emcee_4', alias: 'M Zhayt' }],
        event,
      },
    ])
    const profiles = await screen.findAllByRole('link', { name: /’s profile$/ })
    expect(profiles.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Lhipkram’s profile', '/emcees/lhipkram'],
      ['M Zhayt’s profile', '/emcees/m-zhayt'],
      ['Romano’s profile', '/emcees/emcee_5'],
    ])
  })

  it('links both opponents of a 2v2 and not the partner', async () => {
    renderEmcee([], undefined, [
      {
        _id: 'btl_2v2',
        name: 'Batas & Sinio vs Pricetagg & Kris Delano',
        type: 'TWO_VS_TWO',
        promo: false,
        emcees: [
          { _id: 'emcee_1', alias: 'Batas' },
          { _id: 'emcee_2', slug: 'sinio', alias: 'Sinio' },
          { _id: 'emcee_6', slug: 'pricetagg', alias: 'Pricetagg' },
          { _id: 'emcee_7', slug: 'kris-delano', alias: 'Kris Delano' },
        ],
        winners: [{ _id: 'emcee_1', alias: 'Batas' }, { _id: 'emcee_2', alias: 'Sinio' }],
        event,
      },
    ])
    const profiles = await screen.findAllByRole('link', { name: /’s profile$/ })
    expect(profiles.map((link) => link.getAttribute('href'))).toEqual(['/emcees/pricetagg', '/emcees/kris-delano'])
  })
})
