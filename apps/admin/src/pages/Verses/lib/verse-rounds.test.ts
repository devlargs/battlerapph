import { describe, expect, it } from 'vitest';
import {
  addRoundToRegistry,
  buildRoundPool,
  DEFAULT_BATTLE_ROUNDS,
  getRoundUsage,
  isRoundInUse,
  removeRoundFromRegistry,
  toRoundOptions,
} from './verse-rounds';

const lines = [
  { id: 0, timestamp: 0, roundNumber: 1, speaker: 'A', text: 'one' },
  { id: 1, timestamp: 1, roundNumber: 2, speaker: 'B', text: 'two' },
];

const groups = [
  {
    id: 'g1',
    roundNumber: 1,
    speaker: 'A',
    startLineId: 0,
    endLineId: 0,
    label: '',
    explanation: '',
    techniques: [],
  },
];

describe('verse-rounds', () => {
  it('builds round pool from defaults, extras, lines, and groups', () => {
    expect(buildRoundPool(DEFAULT_BATTLE_ROUNDS, [6], [], lines, groups)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 1000, 1001,
    ]);
  });

  it('keeps assigned rounds even when removed from defaults', () => {
    expect(buildRoundPool(DEFAULT_BATTLE_ROUNDS, [], [1], lines, groups)).toEqual([
      0, 1, 2, 3, 4, 5, 1000, 1001,
    ]);
  });

  it('tracks round usage across lines and groups', () => {
    expect(getRoundUsage(1, lines, groups)).toEqual({
      lineCount: 1,
      groupCount: 1,
    });
    expect(isRoundInUse(getRoundUsage(5, lines, groups))).toBe(false);
  });

  it('adds unique rounds to the registry', () => {
    const result = addRoundToRegistry('6', [1, 2, 3], [], [6]);
    expect(result).toEqual({
      extraRounds: [6],
      removedRounds: [],
    });
  });

  it('lists named sections around the numbered rounds', () => {
    const pool = buildRoundPool(DEFAULT_BATTLE_ROUNDS, [], [4, 5], lines, groups);
    expect(toRoundOptions(pool).map((option) => option.label)).toEqual([
      'Intro',
      'R1',
      'R2',
      'R3',
      'Judging',
      'Results',
    ]);
  });

  it('adds a removed section back by name and refuses unknown or listed names', () => {
    expect(addRoundToRegistry('judging', [0, 1, 1001], [], [1000])).toEqual({
      extraRounds: [1000],
      removedRounds: [],
    });
    expect(addRoundToRegistry('Halftime', [1], [], [])).toBeNull();
    expect(addRoundToRegistry('Intro', [0, 1], [], [])).toBeNull();
  });

  it('blocks removing rounds assigned to lines or groups', () => {
    const usage = getRoundUsage(1, lines, groups);
    expect(removeRoundFromRegistry(1, DEFAULT_BATTLE_ROUNDS, [], [], usage)).toBeNull();
  });

  it('removes unused extra rounds and hides unused defaults', () => {
    const usage = getRoundUsage(6, lines, groups);
    expect(removeRoundFromRegistry(6, DEFAULT_BATTLE_ROUNDS, [6], [], usage)).toEqual({
      extraRounds: [],
      removedRounds: [],
    });

    expect(
      removeRoundFromRegistry(5, DEFAULT_BATTLE_ROUNDS, [], [], {
        lineCount: 0,
        groupCount: 0,
      })
    ).toEqual({
      extraRounds: [],
      removedRounds: [5],
    });
  });
});
