import { describe, expect, it } from 'vitest'
import { leaderboardEntryHref } from '#/lib/reference-leaderboard-links'
import type { ReferenceLeaderboardEntry } from '#/services/supabase/types/leaderboards'

const base: ReferenceLeaderboardEntry = { rank: 1, referenceCount: 3, label: 'X' }

describe('leaderboardEntryHref', () => {
  it('links a league entry to the league-filtered events list', () => {
    expect(
      leaderboardEntryHref({ ...base, leagueId: 'lg_1', leagueSlug: 'fliptop' }),
    ).toBe('/events?league=lg_1')
  })

  it('never links a league entry to /leagues', () => {
    const href = leaderboardEntryHref({ ...base, leagueSlug: 'fliptop' })
    expect(href?.startsWith('/leagues') ?? false).toBe(false)
    expect(href).toBeNull()
  })

  it('keeps emcee, event and line links', () => {
    expect(leaderboardEntryHref({ ...base, emceeId: 'e1', emceeSlug: 'loonie' })).toBe(
      '/emcees/loonie',
    )
    expect(leaderboardEntryHref({ ...base, eventId: 'ev1' })).toBe('/events/ev1')
    expect(
      leaderboardEntryHref({ ...base, battleSlug: 'a-vs-b', lineTimestamp: 12.7 }),
    ).toBe('/battles/a-vs-b/watch?t=12')
    expect(leaderboardEntryHref({ ...base, battleId: 'b1' })).toBe('/battles/b1')
  })

  it('has no link when the entry has no target', () => {
    expect(leaderboardEntryHref(base)).toBeNull()
  })
})
