import { describe, expect, it } from 'vitest';
import {
  INTRO_ROUND,
  isNumberedRound,
  JUDGING_ROUND,
  parseRound,
  RESULTS_ROUND,
  battleRoundName,
  battleRoundShortName,
} from '../index';

describe('round', () => {
  it('names sections by name and rounds by number', () => {
    expect([INTRO_ROUND, 2, JUDGING_ROUND, RESULTS_ROUND].map(battleRoundShortName)).toEqual([
      'Intro',
      'R2',
      'Judging',
      'Results',
    ]);
    expect([INTRO_ROUND, 2, JUDGING_ROUND].map(battleRoundName)).toEqual([
      'Intro',
      'Round 2',
      'Judging',
    ]);
  });

  it('sorts into the running order', () => {
    const sorted = [RESULTS_ROUND, 3, INTRO_ROUND, JUDGING_ROUND, 1].sort((a, b) => a - b);
    expect(sorted.map(battleRoundShortName)).toEqual(['Intro', 'R1', 'R3', 'Judging', 'Results']);
  });

  it('tells numbered rounds from sections', () => {
    expect([INTRO_ROUND, 1, JUDGING_ROUND, RESULTS_ROUND].map(isNumberedRound)).toEqual([
      false,
      true,
      false,
      false,
    ]);
  });

  it('reads typed rounds', () => {
    expect([' intro ', 'JUDGING', 'Results', '6', 'R6', 'round 6'].map(parseRound)).toEqual([
      INTRO_ROUND,
      JUDGING_ROUND,
      RESULTS_ROUND,
      6,
      6,
      6,
    ]);
    expect(['', '0', '1.5', '-1', '100', '1000', 'Halftime'].map(parseRound)).toEqual(
      Array(7).fill(null),
    );
  });
});
