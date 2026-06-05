import { describe, expect, it } from 'vitest';
import {
  applyBulkRoundNumber,
  applyBulkSpeaker,
  getLineIdsInRange,
  getNextVerseLineId,
  parsePastedLineBlocks,
  toVerseLineInput,
} from './verse-lines';

const sampleLines = [
  { id: 0, timestamp: 10, roundNumber: 1, speaker: 'A', text: 'one' },
  { id: 1, timestamp: 20, roundNumber: 1, speaker: 'B', text: 'two' },
  { id: 2, timestamp: 30, roundNumber: 2, speaker: 'A', text: 'three' },
];

describe('verse-lines', () => {
  it('applies bulk speaker to selected ids only', () => {
    const selected = new Set([0, 2]);
    const result = applyBulkSpeaker(sampleLines, selected, 'R-Zone');
    expect(result[0].speaker).toBe('R-Zone');
    expect(result[1].speaker).toBe('B');
    expect(result[2].speaker).toBe('R-Zone');
  });

  it('applies bulk round number to selected ids only', () => {
    const selected = new Set([1]);
    const result = applyBulkRoundNumber(sampleLines, selected, 3);
    expect(result[1].roundNumber).toBe(3);
    expect(result[0].roundNumber).toBe(1);
  });

  it('splits pasted text into non-empty trimmed lines', () => {
    expect(parsePastedLineBlocks('one\ntwo\n\n  three  \r\n')).toEqual([
      'one',
      'two',
      'three',
    ]);
    expect(parsePastedLineBlocks('single line')).toEqual(['single line']);
  });

  it('computes next line id', () => {
    expect(getNextVerseLineId(sampleLines)).toBe(3);
  });

  it('collects line ids in an inclusive id range', () => {
    const ids = getLineIdsInRange(sampleLines, 1, 2);
    expect([...ids].sort()).toEqual([1, 2]);
  });

  it('swaps reversed start and end ids', () => {
    const ids = getLineIdsInRange(sampleLines, 2, 0);
    expect([...ids].sort()).toEqual([0, 1, 2]);
  });

  it('serializes lines for mutation input', () => {
    expect(toVerseLineInput(sampleLines)).toEqual([
      { id: 0, timestamp: 10, roundNumber: 1, speaker: 'A', text: 'one' },
      { id: 1, timestamp: 20, roundNumber: 1, speaker: 'B', text: 'two' },
      { id: 2, timestamp: 30, roundNumber: 2, speaker: 'A', text: 'three' },
    ]);
  });
});
