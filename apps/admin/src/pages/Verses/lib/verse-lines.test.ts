import { describe, expect, it } from 'vitest';
import {
  countHiddenLines,
  insertLinesByTime,
  parsePastedLineBlocks,
  renumberVerseLinesWithIdMap,
  replaceLinesInRange,
  setLinesHidden,
  toVerseLineInput,
  type EditableVerseLine,
} from './verse-lines';

const sampleLines = [
  { id: 0, timestamp: 10, roundNumber: 1, speaker: 'A', text: 'one' },
  { id: 1, timestamp: 20, roundNumber: 1, speaker: 'B', text: 'two' },
  { id: 2, timestamp: 30, roundNumber: 2, speaker: 'A', text: 'three' },
];

describe('verse-lines', () => {
  it('splits pasted text into non-empty trimmed lines', () => {
    expect(parsePastedLineBlocks('one\ntwo\n\n  three  \r\n')).toEqual(['one', 'two', 'three']);
    expect(parsePastedLineBlocks('single line')).toEqual(['single line']);
  });

  it('renumbers line ids to match display order after insert', () => {
    const lines = [
      { id: 0, timestamp: 10, roundNumber: 1, speaker: 'A', text: 'a' },
      { id: 1, timestamp: 20, roundNumber: 1, speaker: 'B', text: 'b' },
      { id: 3, timestamp: 40, roundNumber: 1, speaker: 'D', text: 'd' },
      { id: 4, timestamp: 50, roundNumber: 1, speaker: 'E', text: 'e' },
    ];
    const inserted = [
      ...lines.slice(0, 2),
      { id: 99, timestamp: 30, roundNumber: 1, speaker: 'C', text: 'c' },
      ...lines.slice(2),
    ];

    const { lines: renumbered, idMap } = renumberVerseLinesWithIdMap(inserted);

    expect(renumbered.map((line) => line.id)).toEqual([0, 1, 2, 3, 4]);
    expect(renumbered[2]?.text).toBe('c');
    expect(idMap.get(99)).toBe(2);
  });

  it('hides and shows only the given lines, and sends the flag only for hidden ones', () => {
    const hidden = setLinesHidden(sampleLines, new Set([0, 2]), true);
    expect(countHiddenLines(hidden)).toBe(2);
    expect(hidden[1]).toBe(sampleLines[1]);
    expect(toVerseLineInput(hidden).map((line) => line.hidden)).toEqual([true, undefined, true]);

    const shown = setLinesHidden(hidden, new Set([0, 1, 2]), false);
    expect(toVerseLineInput(shown)).toEqual(sampleLines);
  });

  it('serializes lines for mutation input', () => {
    expect(toVerseLineInput(sampleLines)).toEqual([
      { id: 0, timestamp: 10, roundNumber: 1, speaker: 'A', text: 'one' },
      { id: 1, timestamp: 20, roundNumber: 1, speaker: 'B', text: 'two' },
      { id: 2, timestamp: 30, roundNumber: 2, speaker: 'A', text: 'three' },
    ]);
  });
});

describe('insertLinesByTime', () => {
  const line = (id: number, timestamp: number, text = `line ${id}`): EditableVerseLine => ({
    id,
    timestamp,
    roundNumber: null,
    speaker: 'Unassigned',
    text,
  });
  const existing = [line(0, 10), line(1, 20), line(2, 100)];
  const texts = (lines: EditableVerseLine[]) => lines.map(({ text }) => text);

  it('appends lines later than all others', () => {
    const result = insertLinesByTime(existing, [line(-1, 100, 'a'), line(-1, 130, 'b')]);
    expect(texts(result)).toEqual(['line 0', 'line 1', 'line 2', 'a', 'b']);
    expect(result[0]).toBe(existing[0]);
  });

  it('fills a hole and merges with lines already there', () => {
    const added = [line(-1, 5, 'a'), line(-1, 15, 'b'), line(-1, 50, 'c'), line(-1, 60, 'd')];
    expect(texts(insertLinesByTime(existing, added))).toEqual([
      'a',
      'line 0',
      'b',
      'line 1',
      'c',
      'd',
      'line 2',
    ]);
  });

  it('follows a line of the same second, whatever its fraction', () => {
    const last = [line(0, 1076.66)];
    expect(texts(insertLinesByTime(last, [line(-1, 1076, 'a')]))).toEqual(['line 0', 'a']);
  });

  it('starts an empty transcript', () => {
    expect(texts(insertLinesByTime([], [line(-1, 5, 'a')]))).toEqual(['a']);
  });
});

describe('replaceLinesInRange', () => {
  const line = (id: number, timestamp: number, hidden = false): EditableVerseLine => ({
    id,
    timestamp,
    roundNumber: null,
    speaker: 'Unassigned',
    text: `at ${timestamp}`,
    hidden,
  });
  const existing = [line(0, 9.9), line(1, 10), line(2, 15, true), line(3, 20), line(4, 30)];
  const replace = (start: number, end: number | null) => {
    const { lines, removedLineIds } = replaceLinesInRange(existing, [line(-1, 12)], { start, end });
    return [lines.map(({ timestamp }) => timestamp), [...removedLineIds]];
  };

  it('takes the start and hidden lines but not the end', () => {
    expect(replace(10, 20)).toEqual([
      [9.9, 12, 20, 30],
      [1, 2],
    ]);
  });

  it('goes to the last line without an end', () => {
    expect(replace(10, null)).toEqual([
      [9.9, 12],
      [1, 2, 3, 4],
    ]);
  });

  it('replaces nothing in a hole', () => {
    expect(replace(11, 14)).toEqual([[9.9, 10, 12, 15, 20, 30], []]);
  });
});
