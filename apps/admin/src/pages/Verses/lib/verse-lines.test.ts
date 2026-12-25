import { describe, expect, it } from 'vitest';
import {
  countHiddenLines,
  parsePastedLineBlocks,
  renumberVerseLinesWithIdMap,
  setLinesHidden,
  toVerseLineInput,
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
