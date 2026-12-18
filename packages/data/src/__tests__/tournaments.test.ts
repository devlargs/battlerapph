import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  configureData,
  DataError,
  fetchTournamentBySlugOrId,
  queryTournaments,
  tournamentPath,
  tournamentsQueryOptions,
} from '../index'

const rpc = vi.fn()

beforeEach(() => {
  rpc.mockReset()
  configureData({ getClient: () => ({ rpc }) as never })
})

describe('tournaments', () => {
  it('lists tournaments filtered by league and year', async () => {
    rpc.mockResolvedValue({ data: { hits: [], leagues: [], years: [2026] }, error: null })
    const result = await queryTournaments({ leagueId: 'leg_1', year: 2026 })
    expect(rpc).toHaveBeenCalledWith('web_tournaments', { p_league_id: 'leg_1', p_year: 2026 })
    expect(result.years).toEqual([2026])
  })

  it('sends no filter for all leagues and years', async () => {
    rpc.mockResolvedValue({ data: null, error: null })
    expect(await queryTournaments({ leagueId: '' })).toEqual({ hits: [], leagues: [], years: [] })
    expect(rpc).toHaveBeenCalledWith('web_tournaments', { p_league_id: null, p_year: null })
  })

  it('reads one tournament by slug or id and rejects with DataError', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: null })
    expect(await fetchTournamentBySlugOrId('nope')).toBeNull()
    expect(rpc).toHaveBeenCalledWith('web_tournament_detail', { p_handle: 'nope' })
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'boom' } })
    await expect(fetchTournamentBySlugOrId('x')).rejects.toBeInstanceOf(DataError)
  })

  it('builds paths and query keys', () => {
    expect(tournamentPath({ _id: 'trn_1', slug: 'isabuhay-2026' })).toBe('/tournaments/isabuhay-2026')
    expect(tournamentPath({ _id: 'trn_1', slug: null })).toBe('/tournaments/trn_1')
    expect(tournamentsQueryOptions({ leagueId: 'leg_1', year: 2026 }).queryKey).toEqual([
      'tournaments',
      'leg_1',
      2026,
    ])
  })
})
