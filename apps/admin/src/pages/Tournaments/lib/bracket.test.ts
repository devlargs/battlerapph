import { describe, expect, it } from 'vitest';
import {
  battleResultSide,
  champion,
  disagreesWithBattle,
  indexMatches,
  isLocked,
  matchSides,
  roundName,
  type BracketEntrant,
  type BracketMatch,
} from './bracket';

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

const set = (
  matches: BracketMatch[],
  round: number,
  position: number,
  patch: Partial<BracketMatch>
) => matches.map((m) => (m.round === round && m.position === position ? { ...m, ...patch } : m));

describe('roundName', () => {
  it('names a 16-entrant bracket like the poster', () => {
    expect([1, 2, 3, 4].map((round) => roundName(round, 16))).toEqual([
      'Elimination',
      'Quarterfinals',
      'Semifinals',
      'Finals',
    ]);
  });

  it('names the early rounds of a 32-entrant bracket by size', () => {
    expect([1, 2, 3, 4, 5].map((round) => roundName(round, 32))).toEqual([
      'Round of 32',
      'Round of 16',
      'Quarterfinals',
      'Semifinals',
      'Finals',
    ]);
  });

  it('starts a 4-entrant bracket at the semifinals', () => {
    expect([1, 2].map((round) => roundName(round, 4))).toEqual(['Semifinals', 'Finals']);
  });
});

describe('advancement', () => {
  it('leaves later sides unknown until the feeders have winners', () => {
    const matches = indexMatches(emptyMatches(16));
    expect(matchSides(matches, entrants, 2, 1)).toEqual([[], []]);
  });

  it('moves winners into the next round', () => {
    let matches = emptyMatches(16);
    matches = set(matches, 1, 1, { winnerSide: 1 });
    matches = set(matches, 1, 2, { winnerSide: 1 });
    expect(matchSides(indexMatches(matches), entrants, 2, 1)).toEqual([['shehyee'], ['slockone']]);
  });

  it('locks a match once the next round has a winner or battle', () => {
    let matches = emptyMatches(16);
    matches = set(matches, 1, 1, { winnerSide: 1 });
    expect(isLocked(indexMatches(matches), 1, 1, 16)).toBe(false);
    matches = set(matches, 2, 1, { battleId: 'btl_1' });
    expect(isLocked(indexMatches(matches), 1, 1, 16)).toBe(true);
    expect(isLocked(indexMatches(matches), 1, 2, 16)).toBe(true);
    expect(isLocked(indexMatches(matches), 1, 3, 16)).toBe(false);
  });
});

describe('champion', () => {
  it('is the winner of the final, and none once cleared', () => {
    let matches = emptyMatches(4);
    matches = set(matches, 1, 1, { winnerSide: 2 });
    matches = set(matches, 1, 2, { winnerSide: 1 });
    expect(champion(indexMatches(matches), entrants, 4)).toBeNull();
    matches = set(matches, 2, 1, { winnerSide: 1 });
    expect(champion(indexMatches(matches), entrants, 4)).toEqual(['bagsik']);
    matches = set(matches, 2, 1, { winnerSide: null });
    expect(champion(indexMatches(matches), entrants, 4)).toBeNull();
  });
});

describe('battle result', () => {
  const sides: [string[], string[]] = [['shehyee'], ['bagsik']];

  it('finds the side that holds the battle winners', () => {
    expect(battleResultSide(['bagsik'], sides)).toBe(2);
    expect(battleResultSide([], sides)).toBeNull();
  });

  it('flags a match whose winner disagrees with its battle', () => {
    expect(disagreesWithBattle(1, ['bagsik'], sides)).toBe(true);
    expect(disagreesWithBattle(2, ['bagsik'], sides)).toBe(false);
    expect(disagreesWithBattle(1, [], sides)).toBe(false);
  });
});
