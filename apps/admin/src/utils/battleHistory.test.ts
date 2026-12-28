import type { EmceeHistoryBattle } from '@/api/emcees';
import { battleHistorySummary } from './battleHistory';

const battle: EmceeHistoryBattle = {
  name: 'Batas vs Sinio',
  type: 'ONE_VS_ONE',
  promo: false,
  winners: [{ _id: 'emc_2' }],
  event: { name: 'Ahon 4', date: '2013-11-08T16:00:00Z', league: { name: 'FlipTop' } },
};

describe('battleHistorySummary', () => {
  it('lists one battle per line with its result for the emcee', () => {
    expect(
      battleHistorySummary([battle, { ...battle, winners: [{ _id: 'emc_1' }] }], 'emc_1').split(
        '\n'
      )
    ).toEqual([
      'Nov 09, 2013 · Batas vs Sinio · Lost · 1v1 · Ahon 4 · FlipTop',
      'Nov 09, 2013 · Batas vs Sinio · Won · 1v1 · Ahon 4 · FlipTop',
    ]);
  });

  it('says when the result or the date is not recorded', () => {
    expect(battleHistorySummary([{ ...battle, winners: [], event: null }], 'emc_1')).toBe(
      'No date · Batas vs Sinio · No result · 1v1'
    );
    expect(battleHistorySummary([{ ...battle, winners: [], promo: true }], 'emc_1')).toContain(
      '· Draw ·'
    );
  });
});
