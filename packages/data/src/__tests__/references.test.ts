import { describe, expect, it } from 'vitest'
import {
  formatReferenceTarget,
  leagueEventsHref,
  mapApiReferences,
  resolveReferenceHref,
  resolveVerseGroupTarget,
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

describe('references to verse groups', () => {
  const [other] = mapApiReferences([
    {
      id: 'r1',
      scope: 'highlight',
      kind: 'highlight-verse-group',
      targetVerseGroupId: 'vgr_1',
      linkBattleId: 'btl_2',
      targetBattleSlug: 'mhot-vs-onaks',
      linkBattleName: 'Mhot vs Onaks',
      targetLineText: '12 month bars',
      targetTimestamp: 1101.25,
    },
  ])
  const inBattle = { ...context, currentBattleId: 'btl_1', battleSlug: 'gl-vs-vitrum' }

  it('name the battle and keep the exact start for a group of another battle', () => {
    expect(formatReferenceTarget(other!, inBattle)).toBe('12 month bars · Mhot vs Onaks')
    expect(resolveReferenceHref(other!, inBattle)).toBe('/battles/mhot-vs-onaks/watch?t=1101.25')
  })

  it('have no link when the group of this battle has no shown line', () => {
    const hidden: VerseReference = {
      id: 'r2', scope: 'line', kind: 'line-verse-group', targetVerseGroupId: 'gone', linkBattleId: 'btl_1',
    }
    expect(resolveVerseGroupTarget(hidden, inBattle)).toBeNull()
    expect(resolveReferenceHref(hidden, inBattle)).toBeNull()
  })
})
