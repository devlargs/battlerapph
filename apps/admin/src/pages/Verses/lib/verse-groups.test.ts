import { describe, expect, it } from 'vitest';
import { removeLinesFromVerseGroups, type EditableVerseGroup } from './verse-groups';
import type { EditableVerseLine } from './verse-lines';

describe('removeLinesFromVerseGroups', () => {
  const lines = Array.from({ length: 10 }, (_, id) => ({ id }) as EditableVerseLine);
  const removed = new Set([3, 4, 5]);
  const rangeAfter = (startLineId: number, endLineId: number) =>
    removeLinesFromVerseGroups(
      [{ id: 'g', startLineId, endLineId } as EditableVerseGroup],
      lines,
      removed
    ).map((group) => [group.startLineId, group.endLineId]);

  it.each([
    ['inside', 3, 5, []],
    ['ending in it', 0, 4, [[0, 2]]],
    ['starting in it', 4, 8, [[6, 8]]],
    ['around it', 1, 8, [[1, 8]]],
    ['outside', 6, 9, [[6, 9]]],
  ])('handles a group %s', (_name, start, end, expected) => {
    expect(rangeAfter(start, end)).toEqual(expected);
  });
});
