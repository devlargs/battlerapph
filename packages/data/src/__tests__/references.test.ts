import { describe, expect, it } from 'vitest'
import {
  leagueEventsHref,
  mapApiReferences,
  resolveReferenceHref,
  type ReferenceDisplayContext,
} from '../index'
import type { VerseReference } from '../index'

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
  it("links the battle's own league to its page by slug", () => {
    expect(resolveReferenceHref(leagueHighlight('lg_1'), context)).toBe(
      '/leagues/fliptop',
    )
  })

  it('links another league to its page by slug', () => {
    const reference = { ...leagueHighlight('lg_2'), targetLeagueSlug: 'motus' }
    expect(resolveReferenceHref(reference, context)).toBe('/leagues/motus')
  })

  it('links a league without a slug by id', () => {
    expect(resolveReferenceHref(leagueHighlight('lg_2'), context)).toBe(
      '/leagues/lg_2',
    )
  })

  it("uses the app's own league link when given", () => {
    expect(resolveReferenceHref(leagueHighlight('lg_1'), context, leagueEventsHref)).toBe(
      '/events?league=lg_1',
    )
  })

  it('has no link without a target league', () => {
    expect(resolveReferenceHref(leagueHighlight(), context)).toBeNull()
  })
})

describe('resolveReferenceHref for records outside the battle', () => {
  it('links an emcee by slug', () => {
    const [reference] = mapApiReferences([
      { id: 'r1', scope: 'highlight', kind: 'highlight-emcee', targetEmceeId: 'emc_1', targetEmceeSlug: 'loonie' },
    ])
    expect(resolveReferenceHref(reference!, context)).toBe('/emcees/loonie')
  })

  it('links an event by slug', () => {
    const [reference] = mapApiReferences([
      { id: 'r1', scope: 'highlight', kind: 'highlight-event', targetEventId: 'evt_1', targetEventSlug: 'ahon-1' },
    ])
    expect(resolveReferenceHref(reference!, context)).toBe('/events/ahon-1')
  })
})
