import { describe, expect, it } from 'vitest';
import { tournamentFactsSummary } from './tournamentFacts';

const tournament = {
  name: 'Isabuhay 2026',
  league: { id: 'lea_1', name: 'FlipTop' },
  type: 'ONE_VS_ONE' as const,
  size: 16,
  yearCommenced: 2026,
  isComplete: false,
  image: 'https://example.com/isabuhay.jpg',
  imageSource: null,
};

describe('tournamentFactsSummary', () => {
  it('lists the tournament facts', () => {
    const summary = tournamentFactsSummary(tournament);
    expect(summary.split('\n')).toEqual([
      'Tournament name: Isabuhay 2026',
      'League: FlipTop',
      expect.stringMatching(/^Format: /),
      'Bracket size: 16 entrants',
      'Commenced: 2026',
      'Status: Ongoing',
      'Picture: Yes',
    ]);
  });

  it('says what is missing', () => {
    const summary = tournamentFactsSummary({
      ...tournament,
      league: null,
      yearCommenced: null,
      image: null,
    });
    expect(summary).toContain('League: Not recorded');
    expect(summary).toContain('Commenced: Not recorded');
    expect(summary).toContain('Picture: No picture');
  });
});
