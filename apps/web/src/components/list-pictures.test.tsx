import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Battles from './Battles'
import Emcees from './Emcees'
import Events from './Events'
import Locations from './Locations'

const { state, list } = vi.hoisted(() => {
  const state = { search: {}, rows: [] as object[] }
  const list = () => ({ data: { hits: state.rows, locations: state.rows, totalHits: state.rows.length } })
  return { state, list }
})

vi.mock('@tanstack/react-router', () => ({
  getRouteApi: () => ({ useSearch: () => state.search, useNavigate: () => () => {}, useLoaderData: () => ({}) }),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}))
vi.mock('#/hooks/use-battles', () => ({ BATTLES_PAGE_SIZE: 20, useBattlesSearch: list }))
vi.mock('#/hooks/use-emcees', () => ({ EMCEES_PAGE_SIZE: 20, useEmceesSearch: list }))
vi.mock('#/hooks/use-events', () => ({
  EVENTS_PAGE_SIZE: 20,
  useEventsSearch: list,
  useEventLeagueFilterOptions: () => ({ data: [] }),
}))
vi.mock('#/hooks/use-locations', () => ({ useLocations: list }))
vi.mock('#/components/BattleYearLinks', () => ({ default: () => null }))
vi.mock('#/components/EmceeLetterLinks', () => ({ default: () => null }))
vi.mock('#/components/EventYearLinks', () => ({ default: () => null }))

function loading(page: ReactNode) {
  return [...renderToString(page).matchAll(/<img[^>]*>/g)].map(([img]) => {
    if (img.includes('fetchPriority="high"')) return img.includes('loading="lazy"') ? 'lazy priority' : 'priority'
    return img.includes('loading="lazy"') ? 'lazy' : 'eager'
  })
}

const battle = (id: string, youtubeId: string | null = `video-${id}`) => ({ _id: id, name: id, youtubeId })
const card = (id: string, imageSource: string | null = `https://img.test/${id}.jpg`) => ({
  _id: id,
  name: id,
  alias: id,
  imageSource,
})

beforeEach(() => {
  state.search = { q: '', page: 1, sort: '', letter: '', league: '', year: 0 }
})

describe('list page pictures', () => {
  it('puts the top battle first', () => {
    state.rows = ['a', 'b', 'c', 'd', 'e'].map((id) => battle(id))
    expect(loading(<Battles />)).toEqual(['priority', 'lazy', 'lazy', 'lazy', 'lazy'])
  })

  it('puts the first battle row first when there is no top three', () => {
    state.search = { ...state.search, q: 'loonie' }
    state.rows = ['a', 'b', 'c', 'd'].map((id) => battle(id))
    expect(loading(<Battles />)).toEqual(['priority', 'lazy', 'lazy', 'lazy'])
  })

  it('skips a battle without a thumbnail', () => {
    state.rows = [battle('a', null), battle('b'), battle('c'), battle('d')]
    expect(loading(<Battles />)).toEqual(['priority', 'lazy', 'lazy'])
  })

  it('says a battle has no video yet instead of 0 views', () => {
    state.rows = ['a', 'b', 'c', 'd'].map((id) => battle(id))
    expect(renderToString(<Battles />)).not.toContain('No video yet')
    state.rows = [battle('a', null), battle('b', null), battle('c', null), battle('d', null)]
    const html = renderToString(<Battles />)
    expect(html).toContain('No video yet')
    expect(html).not.toMatch(/class="score[^"]*">0</)
  })

  it('loads the first two emcees eagerly and the first one with priority', () => {
    state.rows = ['a', 'b', 'c', 'd'].map((id) => card(id))
    expect(loading(<Emcees />)).toEqual(['priority', 'eager', 'lazy', 'lazy'])
  })

  it('skips an emcee without a picture', () => {
    state.rows = [card('a', null), card('b'), card('c')]
    expect(loading(<Emcees />)).toEqual(['priority', 'lazy'])
  })

  it('gives one venue priority across every region', () => {
    state.rows = [
      { ...card('a', null), region: 'NCR' },
      { ...card('b'), region: 'NCR' },
      { ...card('c'), region: 'Bicol' },
    ]
    expect(loading(<Locations />)).toEqual(['priority', 'lazy'])
  })

  it('loads the first two events eagerly', () => {
    state.rows = ['a', 'b', 'c'].map((id) => card(id))
    expect(loading(<Events />)).toEqual(['eager', 'eager', 'lazy'])
  })
})
