import { describe, expect, it } from 'vitest';
import { leagueFactsSummary } from './leagueFacts';

const league = {
  name: 'FlipTop',
  about: 'The first Filipino rap battle league.',
  website: 'https://fliptop.com.ph',
  facebook: null,
  instagram: null,
  twitter: null,
  founders: [{ id: 'fnd_1', alias: 'Anygma' }],
  image: null,
  imageSource: 'https://example.com/fliptop.jpg',
};

describe('leagueFactsSummary', () => {
  it('lists the league facts', () => {
    expect(leagueFactsSummary(league).split('\n')).toEqual([
      'League name: FlipTop',
      'Picture: Yes',
      'Description: The first Filipino rap battle league.',
      'Website: https://fliptop.com.ph',
      'Facebook: Not recorded',
      'Instagram: Not recorded',
      'X: Not recorded',
      'Founders: Anygma',
    ]);
  });

  it('says what is missing', () => {
    const summary = leagueFactsSummary({ ...league, imageSource: null, founders: [] });
    expect(summary).toContain('Picture: No picture');
    expect(summary).toContain('Founders: Not recorded');
  });
});
