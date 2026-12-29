// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import LeagueDetail from './LeagueDetail'

const { state } = vi.hoisted(() => ({ state: { tournaments: [] as object[] | undefined, founders: [] as object[] } }))

vi.mock('#/components/battle/SuggestFactsCorrectionDialog', () => ({
  SuggestFactsCorrectionDialog: ({ page, pageId, choices }: { page: string; pageId: string; choices: { label: string }[] }) => (
    <div role="dialog">{[page, pageId, choices[0]?.label].join(' ')}</div>
  ),
}))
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
      founderProfiles: state.founders,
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

const anygma = {
  _id: 'fnd_1',
  alias: 'Anygma',
  firstName: 'Alaric Riam',
  lastName: 'Yuson',
  image: null,
  website: null,
  facebook: null,
  instagram: null,
  twitter: null,
  youtube: 'https://www.youtube.com/@anygma',
  spotify: null,
  emcee: { _id: 'emc_1', alias: 'Anygma', slug: 'anygma' },
}

it('shows a founder who is an emcee with a link to the emcee page', () => {
  state.founders = [anygma]
  const html = renderToString(<LeagueDetail leagueId="fliptop" />)
  expect(html).toContain('>Founder</h2>')
  expect(html).toContain('<a href="/emcees/anygma">Anygma</a>')
  expect(html).toContain('Alaric Riam Yuson')
  expect(html).toContain('https://www.youtube.com/@anygma')
})

it('shows other founders as plain text, and no heading without founders', () => {
  state.founders = [anygma, { ...anygma, _id: 'fnd_2', alias: 'M Zhayt', emcee: null }]
  const html = renderToString(<LeagueDetail leagueId="fliptop" />)
  expect(html).toContain('>Founders</h2>')
  expect(html).toContain('M Zhayt')
  expect(html.match(/href="\/emcees\//g)).toHaveLength(1)
  state.founders = []
  expect(renderToString(<LeagueDetail leagueId="fliptop" />)).not.toContain('Founder')
})

it('opens the correction form for the league', () => {
  render(<LeagueDetail leagueId="fliptop" />)
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Suggest a correction' }))
  expect(screen.getByRole('dialog').textContent).toBe('league lg_1 League name')
})
