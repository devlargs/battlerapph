import { describe, expect, it } from 'vitest'
import type { TournamentHit } from '@battlerapph/data'
import {
  battlesSnippet,
  battleYearSnippet,
  emceesSnippet,
  eventsSnippet,
  emceeArchiveSummary,
  emceeFullName,
  emceeSnippet,
  eventSnippet,
  judgedResult,
  latestEvents,
  leaguesDescription,
  leagueSnippet,
  longDate,
  mainLeague,
  tournamentDescription,
  tournamentsDescription,
  tournamentsShareImage,
  tournamentsTitle,
  tournamentTitle,
  venuesDescription,
  venueSnippet,
} from './page-snippets'

const inLeague = (name: string | null) => ({
  name: 'Neo vs Loonie',
  type: 'ONE_VS_ONE',
  emcees: [
    { _id: 'emc_n', alias: 'Neo' },
    { _id: 'emc_l', alias: 'Loonie' },
  ],
  event: { _id: 'e', name: 'E', date: '2020-01-01', league: name ? { _id: name, name } : null },
})

describe('longDate', () => {
  it('writes the Philippine calendar day in words', () => {
    expect(longDate('2019-08-09T16:00:00Z')).toBe('August 10, 2019')
    expect(longDate(null)).toBeUndefined()
  })
})

describe('leaguesDescription', () => {
  it('counts the leagues and names the first ones', () => {
    expect(
      leaguesDescription([
        { name: 'FlipTop', eventCount: 206, battleCount: 1488 },
        { name: 'Motus', eventCount: 1, battleCount: 6 },
      ]),
    ).toBe(
      '2 Philippine battle rap leagues in the archive: FlipTop (206 events, 1,488 battles), Motus (1 event, 6 battles). See the events, emcees, tournaments and most viewed battles of each one.',
    )
  })

  it('promises no numbers when the list is missing', () => {
    expect(leaguesDescription(undefined)).not.toMatch(/\d/)
  })
})

describe('emceeSnippet', () => {
  const damsa = { _id: 'emc_d', alias: 'Damsa', wins: 12, losses: 5, shortDescription: 'Damsa is a FlipTop emcee from Laguna.' }

  it('names the main league and ends with the record', () => {
    const snippet = emceeSnippet(damsa, [inLeague('FlipTop'), inLeague('FlipTop'), inLeague('Sunugan')])
    expect(snippet.title).toBe('Damsa | FlipTop Battles, Record & Lyrics')
    expect(snippet.description).toMatch(/^Damsa is a FlipTop emcee from Laguna\. Record: 12 wins, 5 losses/)
  })

  it('builds the description from the battles when there is no bio', () => {
    const snippet = emceeSnippet(
      { _id: 'emc_n', alias: 'Neo', wins: 1, losses: 1, shortDescription: ' ' },
      [inLeague(null)],
    )
    expect(snippet.title).toBe('Neo | Battles, Record & Lyrics')
    expect(snippet.description).toBe(
      'Neo has 1 recorded battle in 2020, with 1 win and 1 loss in FlipTop 1v1s. Latest: vs Loonie at E (January 1, 2020). Full battle lyrics and transcripts.',
    )
  })

  it('does not promise lyrics for an emcee with no battles', () => {
    expect(emceeSnippet({ _id: 'emc_n', alias: 'Neo', wins: 0, losses: 0 }, []).description).toBe(
      'Neo is an emcee in the Battle Rap PH archive, with no battles recorded yet.',
    )
  })

  it('adds the real name between the bio and the record', () => {
    const snippet = emceeSnippet({ ...damsa, firstName: 'Juan', lastName: 'Cruz' }, [inLeague('FlipTop')])
    expect(snippet.description).toMatch(
      /^Damsa is a FlipTop emcee from Laguna\. Real name: Juan Cruz\. Record: 12 wins, 5 losses/,
    )
  })

  it('adds the real name to a description built from the battles', () => {
    const snippet = emceeSnippet(
      { _id: 'emc_n', alias: 'Neo', wins: 0, losses: 0, firstName: 'Thomas', lastName: null },
      [],
    )
    expect(snippet.description).toBe(
      'Neo is an emcee in the Battle Rap PH archive, with no battles recorded yet. Real name: Thomas.',
    )
  })

  it('does not repeat a real name the bio already gives', () => {
    const snippet = emceeSnippet(
      { ...damsa, shortDescription: 'Damsa (Juan Cruz) is from Laguna.', firstName: 'Juan', lastName: 'Cruz' },
      [],
    )
    expect(snippet.description).not.toContain('Real name')
  })

  it('has no real name when it is the alias or missing', () => {
    expect(emceeFullName({ alias: 'Damsa', firstName: ' damsa ', lastName: '' })).toBeUndefined()
    expect(emceeFullName({ alias: 'Damsa' })).toBeUndefined()
    expect(emceeFullName({ alias: 'Damsa', firstName: ' Juan ', lastName: 'Cruz' })).toBe('Juan Cruz')
  })

  const against = (aliases: string[], date: string, type = 'ONE_VS_ONE') => ({
    ...inLeague('FlipTop'),
    type,
    emcees: ['Damsa', ...aliases].map((alias) => ({
      _id: alias === 'Damsa' ? damsa._id : `emc_${alias}`,
      alias,
    })),
    event: { ...inLeague('FlipTop').event, date },
  })

  it('names the three most faced opponents before the record', () => {
    const snippet = emceeSnippet(damsa, [
      against(['Zaito'], '2015-01-01'),
      against(['Apekz'], '2016-01-01'),
      against(['Loonie'], '2017-01-01'),
      against(['Sinio'], '2011-01-01'),
      against(['Sinio'], '2012-01-01'),
      against(['Sinio'], '2013-01-01'),
    ])
    expect(snippet.description).toBe(
      'Damsa is a FlipTop emcee from Laguna. Battled Sinio, Loonie & Apekz. Record: 12 wins, 5 losses, with full battle lyrics and transcripts.',
    )
  })

  it('names a one-on-one opponent before a later Royal Rumble', () => {
    const snippet = emceeSnippet(damsa, [
      against(['Apekz', 'Batas', 'Zaito'], '2020-01-01', 'ROYAL_RUMBLE'),
      against(['Loonie'], '2012-01-01'),
    ])
    expect(snippet.description).toContain('Battled Loonie, Apekz & Batas.')
  })

  it('does not repeat an opponent the bio already names', () => {
    const snippet = emceeSnippet({ ...damsa, shortDescription: 'Damsa beat Loonie.' }, [
      against(['Loonie'], '2017-01-01'),
      against(['Apekz'], '2016-01-01'),
    ])
    expect(snippet.description).toContain('Damsa beat Loonie. Battled Apekz. Record:')
  })

  it('names fewer opponents rather than cutting off the record', () => {
    const snippet = emceeSnippet({ ...damsa, shortDescription: 'x'.repeat(200) }, [
      against(['A'.repeat(30)], '2017-01-01'),
      against(['B'.repeat(30)], '2016-01-01'),
      against(['C'.repeat(30)], '2015-01-01'),
    ])
    expect(snippet.description.length).toBeLessThanOrEqual(300)
    expect(snippet.description).toContain(`Battled ${'A'.repeat(30)}. Record: 12 wins, 5 losses`)
    expect(snippet.description).toMatch(/transcripts\.$/)
  })

  it('names accolades best first, without emoji, before the opponents', () => {
    const snippet = emceeSnippet(
      { ...damsa, accolades: ['🥉 Dos Por Dos Semi-Finalist', '🏆 Isabuhay 2016 Champion'] },
      [against(['Apekz'], '2016-01-01')],
    )
    expect(snippet.description).toBe(
      'Damsa is a FlipTop emcee from Laguna. Accolades: Isabuhay 2016 Champion, Dos Por Dos Semi-Finalist. Battled Apekz. Record: 12 wins, 5 losses, with full battle lyrics and transcripts.',
    )
  })

  it('names a hand-typed accolade before placings and stops at three', () => {
    const { description } = emceeSnippet(
      {
        ...damsa,
        accolades: [
          '🥉 Isabuhay 2013 Semi-Finalist',
          '🥈 Dos Por Dos 2017 Finalist',
          '👀 #1 Most Viewed Battle Rapper in the World',
          '🥉 Isabuhay 2014 Semi-Finalist',
        ],
      },
      [],
    )
    expect(description).toContain(
      'Accolades: #1 Most Viewed Battle Rapper in the World, Dos Por Dos 2017 Finalist, Isabuhay 2013 Semi-Finalist. Record:',
    )
  })

  it('does not repeat an accolade the bio names, or mention none', () => {
    const shortDescription = 'Damsa is the Isabuhay 2016 Champion.'
    const accolades = ['🏆 Isabuhay 2016 Champion']
    expect(emceeSnippet({ ...damsa, shortDescription, accolades }, []).description).not.toContain('Accolades')
    expect(emceeSnippet({ ...damsa, accolades: [] }, []).description).not.toContain('Accolades')
  })

  it('names fewer accolades rather than cutting off the record', () => {
    const { description } = emceeSnippet(
      {
        ...damsa,
        shortDescription: 'x'.repeat(170),
        accolades: [`${'A'.repeat(30)} Champion`, `${'B'.repeat(30)} Champion`],
      },
      [],
    )
    expect(description.length).toBeLessThanOrEqual(300)
    expect(description).toContain(`Accolades: ${'A'.repeat(30)} Champion. Record: 12 wins, 5 losses`)
    expect(description).toMatch(/transcripts\.$/)
  })

  it('names accolades in a description built from the battles', () => {
    const { description } = emceeSnippet(
      { _id: 'emc_n', alias: 'Neo', wins: 1, losses: 1, accolades: ['🥈 Pedestal Finalist'] },
      [inLeague(null)],
    )
    expect(description).toMatch(/Accolades: Pedestal Finalist\. Full battle lyrics and transcripts\.$/)
  })

  it('breaks a tie in favour of the league seen first', () => {
    expect(mainLeague([inLeague('Sunugan'), inLeague('FlipTop')])).toBe('Sunugan')
  })
})

describe('emceeArchiveSummary', () => {
  const neo = { _id: 'emc_n', alias: 'Neo', wins: 0, losses: 0 }
  const battle = inLeague('FlipTop')

  it('covers the years and leaves out a record of nothing', () => {
    const older = { ...battle, event: { ...battle.event, date: '2012-05-01' } }
    expect(emceeArchiveSummary(neo, [older, battle])).toBe(
      'Neo has 2 recorded battles in FlipTop from 2012 to 2020. Latest: vs Loonie at E (January 1, 2020).',
    )
  })

  it('names the battle when the sides are not known', () => {
    const team = {
      ...battle,
      name: 'Neo & A vs B & C',
      type: 'TWO_VS_TWO',
      emcees: ['emc_n', 'a', 'b', 'c'].map((id) => ({ _id: id, alias: id })),
    }
    expect(emceeArchiveSummary(neo, [team])).toContain('Latest: Neo & A vs B & C at E')
  })

  it('says so when no battles are recorded', () => {
    expect(emceeArchiveSummary(neo, [])).toBe(
      'Neo is an emcee in the Battle Rap PH archive, with no battles recorded yet.',
    )
  })
})

describe('judgedResult', () => {
  const winner = { _id: 'emc_d', alias: 'Damsa' }
  const vote = (id: string) => ({ content: '', votedFor: [id], judge: { id: 'j', alias: 'J' } })

  it('gives the winner and the judges vote count', () => {
    expect(
      judgedResult({
        winners: [winner],
        judging: [vote('emc_d'), vote('emc_d'), vote('emc_d'), vote('emc_t'), vote('emc_t')],
      }),
    ).toBe('Damsa won 3-2.')
  })

  it('gives the winner alone when no votes are recorded', () => {
    expect(judgedResult({ winners: [winner], judging: [] })).toBe('Damsa won.')
  })

  it('is empty without a winner', () => {
    expect(judgedResult({ winners: [], judging: [vote('emc_d')] })).toBeUndefined()
  })
})

describe('eventSnippet', () => {
  const event = {
    name: 'Unibersikulo 7',
    date: '2019-08-09T16:00:00Z',
    league: { _id: 'l', name: 'FlipTop' },
    location: { _id: 'v', name: 'TIU Theater' },
  }
  const card = Array.from({ length: 9 }, (_, i) => ({
    name: `A${i} vs B${i}`,
    emcees: [
      { _id: `a${i}`, alias: `A${i}` },
      { _id: `b${i}`, alias: `B${i}` },
    ],
    winners: i === 0 ? [{ _id: 'b0', alias: 'B0' }] : [],
  }))

  it('leads with the league and gives the date, venue, size and first match-ups', () => {
    const snippet = eventSnippet(event, card)
    expect(snippet.title).toBe('FlipTop Unibersikulo 7 (2019): Lineup, Results & Lyrics')
    expect(snippet.description).toContain('on August 10, 2019 at TIU Theater with 9 battles: A0 vs B0, A1 vs B1')
  })

  it('does not repeat a league already in the name', () => {
    expect(eventSnippet({ ...event, name: 'FlipTop Ahon 16' }, []).title).toBe('FlipTop Ahon 16 (2019): Lineup & Lyrics')
  })

  it('shortens a long title and keeps the year', () => {
    const titled = (name: string) => eventSnippet({ ...event, name }, card).title
    expect(titled('Process of Illumination 6: Central Luzon')).toBe(
      'FlipTop Process of Illumination 6: Central Luzon (2019): Results',
    )
    const longest = titled('Grain Assault 4: FlipTop Third Anniversary / Dos Por Dos 2 Tournament')
    expect(longest.length).toBeLessThanOrEqual(70)
    expect(longest.endsWith('(2019)')).toBe(true)
  })
})

describe('venuesDescription', () => {
  const venue = (name: string, province: string | null, region: string | null, eventCount: number) => ({
    name,
    province,
    region,
    eventCount,
  })

  it('counts venues and regions and names the most used ones', () => {
    const text = venuesDescription([
      venue('Baraks', 'Metro Manila', 'National Capital Region', 15),
      venue('B-Side', 'Metro Manila', 'National Capital Region', 44),
      venue('Cap Center', 'Cebu', 'Central Visayas', 10),
      venue('Classroom Bar', null, null, 1),
    ])
    expect(text).toBe(
      '4 venues across 2 regions that have hosted FlipTop and Philippine battle rap events, from B-Side in Metro Manila (44 events) to Cap Center in Cebu (10 events). See every event held at each one.',
    )
  })

  it('leaves out what is not known', () => {
    expect(venuesDescription([venue('Classroom Bar', null, null, 0)])).toBe(
      '1 venue that has hosted FlipTop and Philippine battle rap events. See every event held at each one.',
    )
    expect(venuesDescription(undefined)).not.toMatch(/\d|undefined/)
  })
})

describe('venueSnippet', () => {
  const venue = { name: 'TIU Theater', province: 'Metro Manila', region: 'National Capital Region' }
  const events = [
    { name: 'Old One', date: '2015-03-01T00:00:00Z' },
    { name: 'Newest', date: '2024-05-01T00:00:00Z' },
    { name: 'Middle', date: '2019-08-09T16:00:00Z' },
  ]

  it('counts the events, gives the years and names the latest', () => {
    const snippet = venueSnippet(venue, events)
    expect(snippet.title).toBe('TIU Theater, Metro Manila | Battle Rap Events')
    expect(snippet.description).toContain('3 battle rap events held at TIU Theater, Metro Manila, National Capital Region from 2015 to 2024, including Newest, Middle, Old One.')
  })

  it('orders events newest first', () => {
    expect(latestEvents(events, 2).map((event) => event.name)).toEqual(['Newest', 'Middle'])
  })
})

describe('tournament descriptions', () => {
  const hit = (name: string, isComplete: boolean, champion: string | null): TournamentHit => ({
    _id: name,
    name,
    slug: null,
    image: null,
    type: 'ONE_VS_ONE',
    size: 16,
    isComplete,
    leagueId: null,
    leagueName: 'FlipTop',
    yearCommenced: null,
    startDate: null,
    endDate: null,
    champion: champion ? [{ _id: champion, alias: champion, slug: null, image: null }] : null,
  })

  it('counts the tournaments and names the latest champion, whatever the flag says', () => {
    const text = tournamentsDescription([
      { ...hit('Isabuhay 2026', true, null), yearCommenced: 2026 },
      { ...hit('Isabuhay 2025', false, 'Sayadd'), yearCommenced: 2025 },
      { ...hit('Isabuhay 2013', true, 'Aklas'), endDate: '2013-12-21T00:00:00Z' },
    ])
    expect(text).toBe(
      '3 FlipTop Isabuhay battle rap tournaments (2013 to 2026), with every champion, runner-up and full bracket. Isabuhay 2025 was won by Sayadd.',
    )
    expect(tournamentsDescription(undefined)).not.toMatch(/\d|undefined/)
  })

  it('builds the title from the tournaments present', () => {
    const isabuhay = [hit('Isabuhay 2026', false, null), hit('Isabuhay 2025', true, 'Sayadd')]
    expect(tournamentsTitle(isabuhay)).toBe('Tournaments | FlipTop Isabuhay Brackets & Champions')
    const bagsakan = { ...hit('Bagsakan 2027', false, null), leagueName: 'Sunugan' }
    expect(tournamentsTitle([bagsakan, ...isabuhay])).toBe(
      'Tournaments | Bagsakan & Isabuhay Brackets & Champions',
    )
    expect(tournamentsTitle([hit('A Very Long Tournament Name Indeed', false, null), ...isabuhay])).toBe(
      'Tournaments | FlipTop Brackets & Champions',
    )
    expect(tournamentsTitle(undefined)).toBe('Tournaments | Battle Rap Brackets & Champions')
  })

  it('shares the newest picture that is large enough', () => {
    const small = { image: 'https://x.co/a.webp?--w=272--h=151' }
    const large = { image: 'https://x.co/b.webp?--w=900--h=444' }
    expect(tournamentsShareImage([small, { image: null }, large])).toEqual({
      imageUrl: large.image,
      imageSize: { width: 900, height: 444 },
    })
    expect(tournamentsShareImage([small])).toEqual({})
  })

  it('titles a tournament page by what its bracket holds', () => {
    const match = (winnerSide: 1 | null) => ({ round: 1, position: 1, battleId: null, winnerSide })
    const league = { _id: 'lg', name: 'FlipTop', slug: 'fliptop' }
    const cup = (name: string, winnerSide: 1 | null) => ({ name, league, matches: [match(winnerSide)] })
    expect(tournamentTitle(cup('Isabuhay 2013', 1), true)).toBe(
      'FlipTop Isabuhay 2013: Bracket, Results & Champion',
    )
    expect(tournamentTitle(cup('Isabuhay 2026', 1), false)).toBe(
      'FlipTop Isabuhay 2026: Bracket & Results',
    )
    expect(tournamentTitle(cup('Isabuhay 2026', null), false)).toBe('FlipTop Isabuhay 2026: Bracket')
    expect(tournamentTitle(cup('FlipTop Cup', null), false)).toBe('FlipTop Cup: Bracket')
    expect(tournamentTitle(cup('A Tournament Name '.repeat(5), 1), true).length).toBeLessThanOrEqual(70)
  })

  it('names the champion whenever one is recorded', () => {
    const bracket = { name: 'Isabuhay 2025', size: 16, league: { name: 'FlipTop' } }
    expect(tournamentDescription(bracket, [{ alias: 'Sayadd' }])).toContain('Won by Sayadd.')
    expect(tournamentDescription(bracket, null)).not.toContain('Won by')
  })
})

describe('leagueSnippet', () => {
  const fliptop = { name: 'FlipTop', about: null, eventCount: 189, battleCount: 1366, emceeCount: 1 }

  it('names the league in the title and gives its counts', () => {
    expect(leagueSnippet(fliptop)).toEqual({
      title: 'FlipTop Battles, Lyrics & Transcripts | Battle Rap PH',
      description:
        'FlipTop on Battle Rap PH: 189 events, 1,366 battles and 1 emcee, with full lyrics and transcripts.',
    })
  })

  it('adds the description within 300 characters', () => {
    const { description } = leagueSnippet({ ...fliptop, about: 'The first league. '.repeat(40) })
    expect(description).toContain('transcripts. The first league.')
    expect(description.length).toBeLessThanOrEqual(300)
  })
})

describe('battlesSnippet', () => {
  it('counts the battles and names the page from page 2', () => {
    const input = { sort: 'highest_viewed' as const, lastPage: 57, totalHits: 1366 }
    const first = battlesSnippet({ ...input, page: 1 })
    expect(first.title).toBe('Battles | Every Philippine Battle Rap Transcript')
    expect(first.description).toMatch(/^1,366 Philippine rap battles with full transcripts/)
    expect(first.description).not.toContain('Page')
    const third = battlesSnippet({ ...input, page: 3 })
    expect(third.title).toContain('| Page 3')
    expect(third.description).toContain('Page 3 of 57.')
  })

  it('leaves out a count it does not know', () => {
    expect(battlesSnippet({ sort: 'highest_viewed', page: 1 }).description).not.toMatch(/\d/)
  })

  it('titles the latest battles', () => {
    expect(battlesSnippet({ sort: 'recent', page: 1 }).title).toBe(
      'Latest Battles | New Philippine Battle Rap Transcripts',
    )
  })
})

describe('battleYearSnippet', () => {
  it('counts the battles and events of the year', () => {
    const { title, description } = battleYearSnippet(2019, [{ eventId: 'a' }, { eventId: 'a' }, { eventId: 'b' }])
    expect(title).toContain('2019')
    expect(description).toMatch(/^3 battles from 2 events held in 2019/)
  })
})

describe('eventsSnippet', () => {
  const years = [{ year: 2026 }, { year: 2019 }, { year: 2010 }]
  const list = { year: 0, years, lastPage: 8, totalHits: 189 }

  it('counts the events, gives their years and names the page from page 2', () => {
    const first = eventsSnippet({ ...list, page: 1 })
    expect(first.title).toBe('Battle Rap Events | FlipTop, Motus & More: Line-ups & Results')
    expect(first.description).toMatch(/^189 battle rap events from 2010 to 2026 /)
    expect(first.description).not.toContain('Page')
    const third = eventsSnippet({ ...list, page: 3 })
    expect(third.title.endsWith('| Page 3')).toBe(true)
    expect(third.description).toContain('Page 3 of 8.')
  })

  it('names the year of a year page', () => {
    const { title, description } = eventsSnippet({ ...list, year: 2019, page: 1, lastPage: 1, totalHits: 14 })
    expect(title).toBe('2019 Battle Rap Events | FlipTop & More: Line-ups & Results')
    expect(description).toMatch(/^14 battle rap events in 2019 /)
  })

  it('leaves out counts and years it does not know', () => {
    expect(eventsSnippet({ page: 1, year: 0, years: [] }).description).not.toMatch(/\d/)
  })
})

describe('emceesSnippet', () => {
  const list = { sort: 'views_desc' as const, letter: '', lastPage: 19, totalHits: 440 }

  it('counts the emcees and names the page from page 2', () => {
    const first = emceesSnippet({ ...list, page: 1 })
    expect(first.title).toBe('Battle Rap Emcees | FlipTop, Motus & More: Records & Lyrics')
    expect(first.description).toMatch(/^440 emcees, most viewed first,/)
    expect(first.description).not.toContain('Page')
    const third = emceesSnippet({ ...list, page: 3 })
    expect(third.title.endsWith('| Page 3')).toBe(true)
    expect(third.description).toContain('Page 3 of 19.')
  })

  it('names the letter', () => {
    const { title, description } = emceesSnippet({ ...list, letter: 's', page: 1, lastPage: 2, totalHits: 42 })
    expect(title).toBe('Battle Rap Emcees Starting With S | FlipTop & More')
    expect(description).toMatch(/^42 emcees starting with S /)
  })

  it('says most viewed first only in that order and leaves out an unknown count', () => {
    const { description } = emceesSnippet({ sort: 'alias_asc', letter: '', page: 1 })
    expect(description).not.toContain('most viewed')
    expect(description).not.toMatch(/\d/)
  })
})
