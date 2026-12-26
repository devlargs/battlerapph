import { describe, expect, it } from 'vitest'
import type { BattleDetail } from '@battlerapph/data'
import { battleTitle, matchupSuffix, toBattleSeo } from './battle-seo'

describe('matchupSuffix', () => {
  it('is empty when the name lists the emcees in the same order', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', ['Plazma', 'Hallucinate'])).toBe('')
  })

  it('is empty when the name lists the emcees in another order', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', ['Hallucinate', 'Plazma'])).toBe('')
  })

  it('ignores letter case and extra spaces', () => {
    expect(matchupSuffix('BLKD  VS apekz', ['Apekz', 'BLKD'])).toBe('')
  })

  it('adds the match-up when the name differs from the emcees', () => {
    expect(matchupSuffix('Title Match', ['Plazma', 'Hallucinate'])).toBe(
      ' (Plazma vs Hallucinate)',
    )
  })

  it('adds the match-up when the name names only some of the emcees', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', ['Plazma', 'Hallucinate', 'Shehyee'])).toBe(
      ' (Plazma vs Hallucinate vs Shehyee)',
    )
  })

  it('is empty when the name has more than the emcees', () => {
    expect(matchupSuffix('Loonie vs Zaito pt. 1', ['Loonie', 'Zaito'])).toBe('')
    expect(matchupSuffix('Loonie/Abra vs Tipsy D/Third D', ['Tipsy D', 'Third D', 'Loonie', 'Abra'])).toBe('')
  })

  it('does not take part of a word for an emcee', () => {
    expect(matchupSuffix('Kinggl vs Tweng', ['GL', 'Tweng'])).toBe(' (GL vs Tweng)')
  })

  it('is empty when there are no emcees', () => {
    expect(matchupSuffix('Plazma vs Hallucinate', [])).toBe('')
  })
})

describe('battleTitle', () => {
  it('leads with the search, then the league, event and year', () => {
    expect(battleTitle('Damsa vs Towpher', 'Unibersikulo 7', 'FlipTop', 2019)).toBe(
      'Damsa vs Towpher Lyrics & Verses | FlipTop Unibersikulo 7 (2019)',
    )
  })

  it('does not repeat a league the event already names', () => {
    expect(battleTitle('A vs B', 'FlipTop Festival', 'FlipTop', 2020)).toBe('A vs B Lyrics & Verses | FlipTop Festival (2020)')
  })

  it('gives up the verses before the league', () => {
    expect(battleTitle('Loonie vs Tipsy D', 'Bwelta Balentong 3', 'FlipTop', 2016)).toBe(
      'Loonie vs Tipsy D Lyrics | FlipTop Bwelta Balentong 3 (2016)',
    )
  })

  it('drops the league, then the event, and keeps the year', () => {
    const name = 'Shernan/M Zhayt vs Flict-G/Damsa'
    expect(battleTitle(name, 'Second Sight 12', 'FlipTop', 2024)).toBe(`${name} Lyrics | Second Sight 12 (2024)`)
    expect(battleTitle(name, 'Dos Por Dos Tournament Finals', 'FlipTop', 2024)).toBe(`${name} Lyrics | FlipTop (2024)`)
  })

  it('keeps the old pattern without an event', () => {
    expect(battleTitle('A vs B', undefined, 'FlipTop', undefined)).toBe('A vs B | FlipTop Lyrics & Transcript')
    expect(battleTitle('A vs B', undefined, undefined, undefined)).toBe('A vs B Lyrics & Transcript')
  })
})

describe('toBattleSeo', () => {
  const battle: BattleDetail = {
    _id: 'btl_1',
    name: 'Damsa vs Towpher',
    type: 'ONE_VS_ONE',
    promo: false,
    youtubeId: 'abcdefghijk',
    youtubeVideoUrls: [],
    emcees: [],
    event: { _id: 'evt_1', name: 'Unibersikulo 7', date: '2019-08-01T00:00:00Z' },
  }

  it('shares the large thumbnail only when the video has one', () => {
    expect(toBattleSeo({ ...battle, youtubeHdThumbnail: true }).image).toEqual({
      url: 'https://img.youtube.com/vi/abcdefghijk/maxresdefault.jpg',
      width: 1280,
      height: 720,
    })
    expect(toBattleSeo(battle).image).toEqual({
      url: 'https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg',
      width: 480,
      height: 360,
    })
  })

  it('lists every thumbnail size the video is known to have', () => {
    const sizes = (hd: boolean) =>
      toBattleSeo({ ...battle, youtubeHdThumbnail: hd }).thumbnailUrls.map((url) => url.split('/').at(-1))
    expect(sizes(true)).toEqual(['maxresdefault.jpg', 'hqdefault.jpg', 'mqdefault.jpg'])
    expect(sizes(false)).toEqual(['hqdefault.jpg', 'mqdefault.jpg'])
  })

  it('does not invite people to watch a battle whose video is not out', () => {
    expect(toBattleSeo(battle).description).toContain('Watch the battle')
    const unreleased = toBattleSeo({ ...battle, youtubeId: null })
    expect(unreleased.description).toContain('The video has not been released yet.')
    expect(unreleased.description).not.toContain('Watch the battle')
    expect(unreleased.image).toBeUndefined()
  })

  it('names the lyrics, verses and transcript in the description', () => {
    const verses = [{ id: 1, speaker: 'Damsa', text: 'Bara', timestamp: 1 }]
    expect(toBattleSeo({ ...battle, verses }).description).toMatch(
      /^Full lyrics, verses and transcript for Damsa vs Towpher at Unibersikulo 7, 2019\./,
    )
  })

  it('knows whether there is a transcript', () => {
    expect(toBattleSeo(battle).hasTranscript).toBe(false)
    expect(toBattleSeo({ ...battle, verse: '<p>Kanta</p>' }).hasTranscript).toBe(true)
    const verses = [{ id: 1, speaker: 'Damsa', text: 'Bara', timestamp: 1 }]
    expect(toBattleSeo({ ...battle, verses }).hasTranscript).toBe(true)
  })
})
