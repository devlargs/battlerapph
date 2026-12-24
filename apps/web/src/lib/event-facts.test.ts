import { describe, expect, it } from 'vitest'

import { eventFactChoices } from './event-facts'

const event = {
  name: 'Ahon 13',
  date: '2012-07-07T00:00:00.000Z',
  league: { _id: 'lg_1', name: 'FlipTop' },
  location: { _id: 'loc_1', name: 'Tondo Covered Court' },
}

describe('eventFactChoices', () => {
  it('lists every fact with what the page shows', () => {
    expect(eventFactChoices(event as never, 'poster.jpg', 2)).toEqual([
      { label: 'Event name', listed: 'Ahon 13' },
      { label: 'League', listed: 'FlipTop' },
      { label: 'Date', listed: 'Jul 07, 2012' },
      { label: 'Venue', listed: 'Tondo Covered Court' },
      { label: 'Poster', listed: 'Shown' },
      { label: 'Battles on the card', listed: '2 battles' },
    ])
  })

  it('says what is missing', () => {
    const choices = eventFactChoices({ ...event, league: null, location: null } as never, null, 0)
    expect(choices.map((choice) => choice.listed)).toEqual([
      'Ahon 13',
      'Not recorded',
      'Jul 07, 2012',
      'Not recorded',
      'No poster',
      'No battles logged yet',
    ])
  })
})
