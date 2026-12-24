import { describe, expect, it } from 'vitest';
import { battleLineup } from './battleLineup';

describe('battleLineup', () => {
  it('splits a team battle into halves', () => {
    expect(battleLineup('TWO_VS_TWO', ['Abra', 'Loonie', 'Shehyee', 'Smugglaz'])).toBe(
      'Abra & Loonie vs Shehyee & Smugglaz'
    );
  });

  it('shows a one-on-one as two sides', () => {
    expect(battleLineup('ONE_VS_ONE', ['Abra', 'Loonie'])).toBe('Abra vs Loonie');
  });

  it('lists everyone when there are no two sides', () => {
    expect(battleLineup('ROYAL_RUMBLE', ['A', 'B', 'C', 'D'])).toBe('A, B, C, D');
    expect(battleLineup('TWO_VS_TWO', ['A', 'B', 'C'])).toBe('A, B, C');
    expect(battleLineup('ONE_VS_ONE', [])).toBe('');
  });
});
