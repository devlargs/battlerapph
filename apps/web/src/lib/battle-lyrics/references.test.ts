import { describe, expect, it } from 'vitest'
import {
  resolveReferenceHref,
  type ReferenceDisplayContext,
} from '#/lib/battle-lyrics/references'
import type { VerseReference } from '#/lib/battle-lyrics/types'

const context: ReferenceDisplayContext = {
  lines: [],
  verseGroups: [],
  leagueId: 'lg_1',
  leagueSlug: 'fliptop',
}

function leagueHighlight(targetLeagueId?: string): VerseReference {
  return { id: 'r1', scope: 'highlight', kind: 'highlight-league', targetLeagueId }
}

describe('resolveReferenceHref for league highlights', () => {
  it("links the battle's own league to the league-filtered events list", () => {
    expect(resolveReferenceHref(leagueHighlight('lg_1'), context)).toBe(
      '/events?league=lg_1',
    )
  })

  it('links another league to the league-filtered events list', () => {
    expect(resolveReferenceHref(leagueHighlight('lg_2'), context)).toBe(
      '/events?league=lg_2',
    )
  })

  it('has no link without a target league', () => {
    expect(resolveReferenceHref(leagueHighlight(), context)).toBeNull()
  })
})
