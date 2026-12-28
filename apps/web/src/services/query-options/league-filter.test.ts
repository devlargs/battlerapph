import { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { matchLeagueFilter } from './league-filter'

const { fetchLeague } = vi.hoisted(() => ({ fetchLeague: vi.fn() }))

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  eventFilterLeaguesQueryOptions: () => ({
    queryKey: ['event-filter-leagues'],
    queryFn: async () => [{ _id: 'leg_1', name: 'Motus', slug: 'motus' }],
  }),
  leagueDetailQueryOptions: (handle: string) => ({
    queryKey: ['league', handle],
    queryFn: () => fetchLeague(handle),
  }),
}))

const match = (handle: string) => matchLeagueFilter(new QueryClient(), handle)

beforeEach(() => {
  fetchLeague.mockReset().mockResolvedValue(null)
})

describe('matchLeagueFilter', () => {
  it('filters nothing without a league', async () => {
    expect(await match('')).toEqual({ currentHandle: '' })
  })

  it('finds the league by its slug', async () => {
    expect(await match('motus')).toEqual({ leagueId: 'leg_1', currentHandle: 'motus' })
    expect(fetchLeague).not.toHaveBeenCalled()
  })

  it('names the slug of a league given by id', async () => {
    expect(await match('leg_1')).toEqual({ leagueId: 'leg_1', currentHandle: 'motus' })
  })

  it('names the current slug of a league given by a former slug', async () => {
    fetchLeague.mockResolvedValue({ _id: 'leg_1', name: 'Motus', slug: 'motus' })
    expect(await match('motus-battle')).toEqual({ leagueId: 'leg_1', currentHandle: 'motus' })
  })

  it('matches nothing, rather than everything, for an unknown league', async () => {
    expect(await match('nobody')).toEqual({ leagueId: 'nobody', currentHandle: 'nobody' })
  })
})
