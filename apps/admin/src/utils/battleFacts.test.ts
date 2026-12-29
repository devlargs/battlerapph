import { describe, expect, it } from 'vitest';
import { battleFactsSummary } from './battleFacts';

const battle = {
  type: 'ONE_VS_ONE' as const,
  promo: false,
  youtubeId: 'abcdefghijk',
  youtubeVideoUrls: ['https://www.youtube.com/watch?v=abcdefghijk'],
  event: {
    id: 'evt_1',
    name: 'Isabuhay 2024',
    date: '2024-03-01T12:00:00Z',
    league: { id: 'lea_1', name: 'FlipTop' },
  },
  emcees: [
    { id: 'e1', alias: 'Alpha' },
    { id: 'e2', alias: 'Bravo' },
  ],
  winners: [{ id: 'e1', alias: 'Alpha' }],
  judging: [{ judgeId: 'jdg_1', content: 'Clean rounds', votedFor: ['e1'] }],
};

describe('battleFactsSummary', () => {
  it('lists the facts the battle page shows, one per line', () => {
    const summary = battleFactsSummary(battle).split('\n');
    expect(summary).toContain('League: FlipTop');
    expect(summary).toContain('Event: Isabuhay 2024');
    expect(summary).toContain('Emcees: Alpha vs Bravo');
    expect(summary).toContain('Winner: Alpha');
    expect(summary).toContain('Video: https://www.youtube.com/watch?v=abcdefghijk');
    expect(summary.some((line) => line.startsWith('Promo battle'))).toBe(false);
  });

  it('lists the recorded judges with their votes', () => {
    expect(battleFactsSummary(battle, new Map([['jdg_1', 'Batas']]))).toContain(
      'Judges: Batas (voted for Alpha)'
    );
    expect(battleFactsSummary({ ...battle, judging: [] })).toContain('Judges: Not recorded');
    expect(battleFactsSummary({ ...battle, judging: [], promo: true })).not.toContain('Judges');
  });

  it('says when no winner is recorded and leaves out what is missing', () => {
    const summary = battleFactsSummary({
      ...battle,
      winners: [],
      event: null,
      youtubeId: null,
      youtubeVideoUrls: [],
    });
    expect(summary).toContain('Winner: Not recorded');
    expect(summary).not.toContain('League');
    expect(summary).not.toContain('Video');
  });
});
