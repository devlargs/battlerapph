import { describe, expect, it } from 'vitest'
import type { BattleDetail } from '@battlerapph/data'
import { battleFactChoices, buildBattleFacts, type BattleFactSection } from './battle-facts'

function battle(overrides: Partial<BattleDetail> = {}): BattleDetail {
  return {
    _id: 'btl_1',
    slug: 'a-vs-b',
    name: 'A vs B',
    type: 'ONE_VS_ONE',
    promo: false,
    youtubeId: 'abcdefghijk',
    youtubeVideoUrls: ['https://www.youtube.com/watch?v=abcdefghijk'],
    youtubeViews: 1_234_567,
    youtubeLikes: 8_910,
    youtubeStatsUpdatedAt: '2026-12-12T04:00:00Z',
    youtubePublishedAt: '2024-03-04T04:00:00Z',
    youtubeDurationSeconds: 907,
    emcees: [
      { _id: 'emc_a', alias: 'Alpha', slug: 'alpha' },
      { _id: 'emc_b', alias: 'Bravo', slug: 'bravo' },
    ],
    winners: [{ _id: 'emc_a', alias: 'Alpha', slug: 'alpha' }],
    event: {
      _id: 'evt_1',
      name: 'Isabuhay 2024',
      slug: 'isabuhay-2024',
      date: '2024-03-01T12:00:00Z',
      league: { _id: 'lea_1', name: 'FlipTop', slug: 'fliptop' },
    },
    venue: {
      _id: 'loc_1',
      name: 'B-Side',
      slug: 'b-side',
      address: '7274 Malugay Street, Makati City',
      province: 'Metro Manila',
      region: 'National Capital Region',
    },
    verses: [
      { id: 1, uid: 'l1', timestamp: 1, roundNumber: 1, speaker: 'Alpha', text: 'a' },
      { id: 2, uid: 'l2', timestamp: 2, roundNumber: 2, speaker: 'Bravo', text: 'b' },
      { id: 3, uid: 'l3', timestamp: 3, roundNumber: 3, speaker: 'Alpha', text: 'c' },
    ],
    verseGroups: [],
    references: [],
    ...overrides,
  } as BattleDetail
}

function section(sections: BattleFactSection[], title: string) {
  return sections.find((s) => s.title === title)
}

function row(sections: BattleFactSection[], title: string, label: string) {
  return section(sections, title)?.rows.find((r) => r.label === label)
}

describe('buildBattleFacts', () => {
  it('lists the match facts with the venue and its area', () => {
    const facts = buildBattleFacts(battle())
    expect(row(facts, 'Match', 'Format')?.text).toBe('1 vs 1')
    expect(row(facts, 'Match', 'League')?.links).toEqual([
      { kind: 'league', handle: 'fliptop', label: 'FlipTop' },
    ])
    expect(row(facts, 'Match', 'Event')?.links).toEqual([
      { kind: 'event', handle: 'isabuhay-2024', label: 'Isabuhay 2024' },
    ])
    expect(row(facts, 'Match', 'Date')?.text).toBe('Mar 01, 2024')
    expect(row(facts, 'Match', 'Venue')?.links).toEqual([
      { kind: 'venue', handle: 'b-side', label: 'B-Side' },
    ])
    expect(row(facts, 'Match', 'Address')?.text).toBe('7274 Malugay Street, Makati City')
    expect(row(facts, 'Match', 'Area')?.text).toBe('Metro Manila, National Capital Region')
    expect(row(facts, 'Match', 'Promo battle')).toBeUndefined()
  })

  it('lists every emcee of a team battle', () => {
    const emcees = ['a', 'b', 'c', 'd'].map((id) => ({ _id: `emc_${id}`, alias: id.toUpperCase(), slug: id }))
    const facts = buildBattleFacts(battle({ type: 'TWO_VS_TWO', emcees, winners: emcees.slice(0, 2) }))
    expect(row(facts, 'Match', 'Format')?.text).toBe('2 vs 2')
    expect(row(facts, 'Match', 'Emcees')?.links?.map((l) => l.label)).toEqual(['A', 'B', 'C', 'D'])
    expect(row(facts, 'Result', 'Winners')?.links?.map((l) => l.label)).toEqual(['A', 'B'])
  })

  it('leaves out a missing region and a missing venue', () => {
    const noRegion = buildBattleFacts(battle({ venue: { _id: 'loc_1', name: 'B-Side', province: 'Cebu', region: null } }))
    expect(row(noRegion, 'Match', 'Area')?.text).toBe('Cebu')
    expect(row(noRegion, 'Match', 'Address')).toBeUndefined()

    const noVenue = buildBattleFacts(battle({ venue: null }))
    expect(row(noVenue, 'Match', 'Venue')).toBeUndefined()
    expect(row(noVenue, 'Match', 'Area')).toBeUndefined()
  })

  it('marks promo battles', () => {
    expect(row(buildBattleFacts(battle({ promo: true })), 'Match', 'Promo battle')?.text).toBe('Yes')
  })

  it('shows the result, flagged for masking, or Not recorded', () => {
    const winner = row(buildBattleFacts(battle()), 'Result', 'Winner')
    expect(winner?.isResult).toBe(true)
    expect(winner?.links).toEqual([{ kind: 'emcee', handle: 'alpha', label: 'Alpha' }])
    expect(row(buildBattleFacts(battle({ winners: [] })), 'Result', 'Winner')?.text).toBe('Not recorded')
  })

  it('shows the counted video facts in full', () => {
    const facts = buildBattleFacts(battle())
    expect(row(facts, 'Video', 'YouTube views')?.text).toBe('1,234,567')
    expect(row(facts, 'Video', 'YouTube likes')?.text).toBe('8,910')
    expect(row(facts, 'Video', 'Counted')?.text).toBe('Dec 12, 2026')
    expect(row(facts, 'Video', 'Uploaded')?.text).toBe('Mar 04, 2024')
    expect(row(facts, 'Video', 'Length')?.text).toBe('15:07')
    expect(row(facts, 'Video', 'Video')?.links).toEqual([
      { kind: 'external', href: 'https://www.youtube.com/watch?v=abcdefghijk', label: 'Watch on YouTube' },
    ])
  })

  it('keeps only the YouTube link for a video never counted', () => {
    const facts = buildBattleFacts(
      battle({ youtubeViews: 0, youtubeLikes: 0, youtubeStatsUpdatedAt: null, youtubePublishedAt: null, youtubeDurationSeconds: null }),
    )
    expect(section(facts, 'Video')?.rows.map((r) => r.label)).toEqual(['Video'])
  })

  it('links every extra video', () => {
    const facts = buildBattleFacts(
      battle({ youtubeVideoUrls: ['https://www.youtube.com/watch?v=abcdefghijk', 'https://youtu.be/zyxwvutsrqp'] }),
    )
    expect(row(facts, 'Video', 'Videos')?.links?.map((l) => l.label)).toEqual(['Watch on YouTube', 'Video 2'])
  })

  it('has no video section without a video', () => {
    expect(section(buildBattleFacts(battle({ youtubeId: null, youtubeVideoUrls: [] })), 'Video')).toBeUndefined()
  })

  it('does not count the intro, judging or results as rounds', () => {
    const verses = [0, 1, 2, 1000, 1001].map((roundNumber, id) => ({
      id,
      uid: `l${id}`,
      timestamp: id,
      roundNumber,
      speaker: 'Alpha',
      text: 'a',
    }))
    expect(row(buildBattleFacts(battle({ verses })), 'Transcript', 'Rounds')?.text).toBe('2')
  })

  it('counts the transcript', () => {
    const facts = buildBattleFacts(battle({ verseGroups: [{ id: 'g' } as never], references: [{ id: 'r' } as never, { id: 's' } as never] }))
    expect(row(facts, 'Transcript', 'Rounds')?.text).toBe('3')
    expect(row(facts, 'Transcript', 'Lines')?.text).toBe('3')
    expect(row(facts, 'Transcript', 'Verse breakdowns')?.text).toBe('1')
    expect(row(facts, 'Transcript', 'References')?.text).toBe('2')
  })

  it('says when there is no transcript yet', () => {
    expect(row(buildBattleFacts(battle({ verses: [], verse: null })), 'Transcript', 'Transcript')?.text).toBe('No transcript yet')
  })
})

describe('battleFactChoices', () => {
  it('offers match, result and video facts with what is listed, minus the YouTube counts', () => {
    const choices = battleFactChoices(buildBattleFacts(battle()), false)
    const labels = choices.map((choice) => choice.label)
    expect(labels).toContain('Date')
    expect(labels).toContain('Winner')
    expect(labels).toContain('Video')
    expect(labels).not.toContain('YouTube views')
    expect(labels).not.toContain('YouTube likes')
    expect(labels).not.toContain('Counted')
    expect(labels).not.toContain('Lines')
    expect(choices.find((choice) => choice.label === 'League')?.listed).toBe('FlipTop')
    expect(choices.find((choice) => choice.label === 'Emcees')?.listed).toBe('Alpha, Bravo')
    expect(choices.find((choice) => choice.label === 'Video')?.listed).toBe(
      'https://www.youtube.com/watch?v=abcdefghijk',
    )
  })

  it('keeps the winner hidden while results are hidden', () => {
    const choices = battleFactChoices(buildBattleFacts(battle()), true)
    expect(choices.find((choice) => choice.label === 'Winner')?.listed).toBe('Hidden')
  })
})
