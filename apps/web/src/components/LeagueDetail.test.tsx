import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import LeagueDetail from './LeagueDetail'

const { state } = vi.hoisted(() => ({ state: { tournaments: [] as object[] | undefined } }))

vi.mock('#/components/ui/LastUpdatedBy', () => ({ LastUpdatedBy: () => null }))
vi.mock('@tanstack/react-router', () => ({
  Link: ({
    to,
    search,
    children,
    'aria-label': label,
  }: {
    to: string
    search?: { league?: string }
    children: ReactNode
    'aria-label'?: string
  }) => (
    <a href={search?.league ? `${to}?league=${search.league}` : to} aria-label={label}>
      {children}
    </a>
  ),
}))
vi.mock('#/hooks/use-hide-results', () => ({ useHideResults: () => ({ hideResults: false }) }))
vi.mock('#/hooks/use-leagues', () => ({
  useLeagueDetail: () => ({
    league: {
      _id: 'lg_1',
      name: 'FlipTop',
      eventCount: 207,
      battleCount: 1493,
      emceeCount: 463,
      topBattles: [],
      latestEvents: [],
    },
    tournaments: state.tournaments,
  }),
}))

function countLinks() {
  return [...renderToString(<LeagueDetail leagueId="fliptop" />).matchAll(/<a href="([^"]*)" aria-label="([^"]*)"/g)].map(
    ([, href, label]) => [label, href],
  )
}

it('opens each list filtered by the league', () => {
  state.tournaments = [{ _id: 't_1', name: 'Isabuhay', type: 'ONE_VS_ONE', size: 16 }]
  expect(countLinks()).toEqual([
    ['207 events', '/events?league=lg_1'],
    ['1,493 battles', '/battles?league=lg_1'],
    ['463 emcees', '/emcees?league=lg_1'],
    ['1 tournaments', '/tournaments?league=lg_1'],
  ])
})

it('leaves a zero or unknown count as plain text', () => {
  state.tournaments = []
  expect(countLinks()).toHaveLength(3)
  state.tournaments = undefined
  expect(countLinks()).toHaveLength(3)
})
