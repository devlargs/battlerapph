import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, expect, it, vi } from 'vitest'
import TournamentDetail from './TournamentDetail'

const { state } = vi.hoisted(() => ({
  state: { hideResults: false, type: 'ONE_VS_ONE', winnerSide: 1 as 1 | null },
}))

vi.mock('#/components/ui/LastUpdatedBy', () => ({ LastUpdatedBy: () => null }))
vi.mock('@tanstack/react-router', () => ({
  Link: ({
    to,
    params,
    children,
  }: {
    to: string
    params?: { emceeId?: string }
    children: ReactNode
  }) => <a href={to.replace('$emceeId', params?.emceeId ?? '')}>{children}</a>,
}))
vi.mock('#/components/tournament/Bracket', () => ({ default: () => null }))
vi.mock('#/components/battle/SuggestFactsCorrectionDialog', () => ({
  SuggestFactsCorrectionDialog: () => null,
}))
vi.mock('#/hooks/use-hide-results', () => ({
  useHideResults: () => ({ hideResults: state.hideResults }),
}))
vi.mock('#/hooks/use-tournaments', () => ({
  useTournamentDetail: () => {
    const isDuo = state.type === 'TWO_VS_TWO'
    const side = (id: string) => (isDuo ? [id, `${id}_partner`] : [id])
    const entrants = ['steven', 'b', 'c', 'd'].flatMap((id, index) =>
      side(id).map((emceeId, slot) => ({
        emceeId,
        position: Math.floor(index / 2) + 1,
        side: (index % 2) + 1,
        slot: slot + 1,
      })),
    )
    const match = (round: number, position: number, winnerSide: 1 | 2 | null) => ({
      round,
      position,
      battleId: null,
      winnerSide,
    })
    return {
      isLoading: false,
      isError: false,
      error: null,
      data: {
        _id: 'tr_1',
        name: 'Langit Lupa 2026',
        slug: 'langit-lupa-2026',
        image: null,
        type: state.type,
        size: 4,
        isComplete: true,
        league: null,
        yearCommenced: 2026,
        startDate: null,
        endDate: null,
        updatedAt: null,
        matches: [match(1, 1, 1), match(1, 2, 1), match(2, 1, state.winnerSide)],
        entrants,
        emcees: entrants.map(({ emceeId }) => ({
          _id: emceeId,
          alias: emceeId,
          slug: `${emceeId}-slug`,
          image: null,
        })),
        battles: [],
        venues: [],
        previous: null,
        next: null,
      },
    }
  },
}))

const headerHtml = () => {
  const html = renderToString(<TournamentDetail tournamentId="langit-lupa-2026" />)
  return html.slice(0, html.indexOf('</header>'))
}

beforeEach(() => {
  Object.assign(state, { hideResults: false, type: 'ONE_VS_ONE', winnerSide: 1 })
})

it('links the champion to their profile', () => {
  const html = headerHtml()
  expect(html.match(/href="\/emcees\/[^"]+"/g)).toEqual(['href="/emcees/steven-slug"'])
})

it('links each emcee of a winning team', () => {
  state.type = 'TWO_VS_TWO'
  expect(headerHtml().match(/href="\/emcees\/[^"]+"/g)).toEqual([
    'href="/emcees/steven-slug"',
    'href="/emcees/steven_partner-slug"',
  ])
})

it('links no emcee while results are hidden', () => {
  state.hideResults = true
  const html = headerHtml()
  expect(html).toContain('Hidden')
  expect(html).not.toContain('/emcees/')
})

it('links no emcee before there is a champion', () => {
  state.winnerSide = null
  expect(headerHtml()).not.toContain('/emcees/')
})
