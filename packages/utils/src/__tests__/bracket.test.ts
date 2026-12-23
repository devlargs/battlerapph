import { describe, expect, it } from 'vitest';
import {
  bracketColumns,
  bracketHalf,
  bracketHalfLabel,
  champion,
  hideBracketResults,
  indexMatches,
  matchSides,
  roundName,
  type BracketEntrant,
  type BracketMatch,
} from '../index';

const emptyMatches = (size: number): BracketMatch[] => {
  const matches: BracketMatch[] = [];
  for (let round = 1, count = size / 2; count >= 1; round += 1, count /= 2) {
    for (let position = 1; position <= count; position += 1) {
      matches.push({ round, position, battleId: null, winnerSide: null });
    }
  }
  return matches;
};

const entrants: BracketEntrant[] = [
  { emceeId: 'shehyee', position: 1, side: 1, slot: 0 },
  { emceeId: 'bagsik', position: 1, side: 2, slot: 0 },
  { emceeId: 'slockone', position: 2, side: 1, slot: 0 },
  { emceeId: 'kregga', position: 2, side: 2, slot: 0 },
];

const decide = (matches: BracketMatch[], round: number, position: number, side: 1 | 2) =>
  matches.map((match) =>
    match.round === round && match.position === position ? { ...match, winnerSide: side } : match
  );

describe('tournament brackets', () => {
  it('fills a side from the winner of its feeding match', () => {
    let matches = decide(emptyMatches(4), 1, 1, 1);
    matches = decide(matches, 1, 2, 1);
    expect(matchSides(indexMatches(matches), entrants, 2, 1)).toEqual([['shehyee'], ['slockone']]);
  });

  it('names rounds from the end', () => {
    expect([1, 2, 3, 4].map((round) => roundName(round, 16))).toEqual([
      'Elimination',
      'Quarterfinals',
      'Semifinals',
      'Finals',
    ]);
    expect(roundName(1, 32)).toBe('Round of 32');
  });

  it('splits each round into left and right halves around the final', () => {
    const columns = bracketColumns(16);
    expect(columns.final).toBe(4);
    expect(columns.left.map((column) => column.positions)).toEqual([[1, 2, 3, 4], [1, 2], [1]]);
    expect(columns.right.map((column) => column.positions)).toEqual([[5, 6, 7, 8], [3, 4], [2]]);
    expect(bracketHalf(1, 4, 16)).toBe('left');
    expect(bracketHalf(1, 6, 16)).toBe('right');
    expect(bracketHalf(4, 1, 16)).toBe('final');
    expect(bracketHalfLabel('right')).toBe('Right bracket');
  });

  it('draws a 4-entrant bracket as one match per side', () => {
    expect(bracketColumns(4)).toEqual({
      left: [{ round: 1, positions: [1] }],
      right: [{ round: 1, positions: [2] }],
      final: 2,
    });
  });

  it('hides every winner and so every later side and the champion', () => {
    let matches = decide(emptyMatches(4), 1, 1, 1);
    matches = decide(matches, 1, 2, 1);
    matches = decide(matches, 2, 1, 2);
    expect(champion(indexMatches(matches), entrants, 4)).toEqual(['slockone']);
    const hidden = indexMatches(hideBracketResults(matches));
    expect(champion(hidden, entrants, 4)).toBeNull();
    expect(matchSides(hidden, entrants, 2, 1)).toEqual([[], []]);
    expect(matchSides(hidden, entrants, 1, 1)).toEqual([['shehyee'], ['bagsik']]);
  });
});
