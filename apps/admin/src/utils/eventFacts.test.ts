import { describe, expect, it } from 'vitest';
import { eventFactsSummary } from './eventFacts';

const event = {
  name: 'Ahon 13',
  date: '2012-07-07T12:00:00Z',
  league: { id: 'lea_1', name: 'FlipTop' },
  location: { id: 'loc_1', name: 'Tondo Covered Court' },
  image: 'https://example.com/poster.jpg',
  imageSource: null,
};

describe('eventFactsSummary', () => {
  it('lists the event facts', () => {
    expect(eventFactsSummary(event)).toBe(
      [
        'Event name: Ahon 13',
        'League: FlipTop',
        'Date: Jul 07, 2012',
        'Venue: Tondo Covered Court',
        'Poster: Yes',
      ].join('\n')
    );
  });

  it('says what is not recorded', () => {
    expect(
      eventFactsSummary({ ...event, date: null, league: null, location: null, image: null })
    ).toBe(
      [
        'Event name: Ahon 13',
        'League: Not recorded',
        'Date: Not recorded',
        'Venue: Not recorded',
        'Poster: No poster',
      ].join('\n')
    );
  });
});
