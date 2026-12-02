import { describe, expect, it } from 'vitest';
import { filterVerseLines, getSearchMatchingLineIds } from './verse-lines-filter';
import type { EditableVerseLine } from './verse-lines';

const lines: EditableVerseLine[] = [
  { id: 0, timestamp: 10, roundNumber: 1, speaker: 'A', text: 'hello world' },
  { id: 1, timestamp: 20, roundNumber: 2, speaker: 'B', text: 'second line' },
];

describe('filterVerseLines', () => {
  it('filters by round', () => {
    expect(filterVerseLines(lines, { search: '', round: '2', speaker: '' })).toHaveLength(
      1,
    );
  });

  it('filters by search text', () => {
    expect(filterVerseLines(lines, { search: 'hello', round: '', speaker: '' })).toHaveLength(
      1,
    );
  });
});

describe('getSearchMatchingLineIds', () => {
  it('returns matching line ids', () => {
    expect(getSearchMatchingLineIds(lines, 'hello')).toEqual([0]);
    expect(getSearchMatchingLineIds(lines, '')).toEqual([]);
  });
});
