import { describe, expect, it } from 'vitest'
import { leagueFactChoices } from './league-facts'

const league = {
  name: 'FlipTop',
  image: 'https://example.com/fliptop.webp',
  about: 'The first Filipino rap battle league.',
  website: 'https://fliptop.com.ph',
  facebook: null,
  instagram: null,
  twitter: null,
  founderProfiles: [{ alias: 'Anygma' }, { alias: 'M Zhayt' }],
  eventCount: 207,
  battleCount: 1493,
  emceeCount: 463,
}

const listed = (choices: { label: string; listed: string }[]) =>
  Object.fromEntries(choices.map((choice) => [choice.label, choice.listed]))

describe('leagueFactChoices', () => {
  it('lists what the page shows', () => {
    expect(listed(leagueFactChoices(league as never, 12))).toEqual({
      'League name': 'FlipTop',
      Picture: 'Shown',
      Description: 'The first Filipino rap battle league.',
      Website: 'https://fliptop.com.ph',
      Facebook: 'Not recorded',
      Instagram: 'Not recorded',
      X: 'Not recorded',
      Founders: 'Anygma, M Zhayt',
      Events: '207 in the archive',
      Battles: '1,493 in the archive',
      Emcees: '463 in the archive',
      Tournaments: '12 in the archive',
    })
  })

  it('says what is missing', () => {
    const choices = listed(
      leagueFactChoices({ ...league, image: null, about: null, founderProfiles: [] } as never, null),
    )
    expect(choices).toMatchObject({
      Picture: 'No picture',
      Description: 'Not recorded',
      Founders: 'Not recorded',
      Tournaments: 'Not counted right now',
    })
  })
})
