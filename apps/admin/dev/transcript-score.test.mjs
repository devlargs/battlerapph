import { describe, expect, it } from 'vitest';
import {
  align,
  countRepeats,
  scoredWindows,
  scoreTranscript,
  toWords,
} from './transcript-score.mjs';

const line = (timestamp, text, roundNumber = 1) => ({ timestamp, text, roundNumber });

describe('toWords', () => {
  it('ignores case, accents and punctuation, and keeps a name as one word', () => {
    expect(toWords('Sa’yo, Señor SIR Aric!', ['Sir Aric'])).toEqual(['sayo', 'senor', 'siraric']);
  });
});

describe('align', () => {
  it('counts replaced, missing and added words', () => {
    expect(align(['a', 'b', 'c', 'd'], ['a', 'x', 'c', 'd', 'e'])).toMatchObject({ edits: 2 });
    expect(align(['a', 'b'], [])).toEqual({ edits: 2, matched: [] });
    expect(align([], ['a'])).toEqual({ edits: 1, matched: [] });
  });
});

describe('scoredWindows', () => {
  it('leaves out lines without a wanted round', () => {
    const windows = scoredWindows(
      [line(0, 'intro', null), line(5, 'una'), line(8, 'dalawa'), line(12, 'sigaw', null)],
      [1]
    );
    expect(windows).toMatchObject([
      { from: 5, to: 12, lines: [{ text: 'una' }, { text: 'dalawa' }] },
    ]);
  });
});

describe('scoreTranscript', () => {
  it('scores words and names inside the windows only', () => {
    const windows = scoredWindows([line(5, 'Onaks ikaw ba to'), line(9, 'x', null)], [1]);
    const score = scoreTranscript({
      windows,
      names: ['Onaks', 'Mhot'],
      lines: [line(1, 'Mhot'), line(4.8, 'O Nax ikaw ba to Mhot'), line(9, 'Onaks')],
    });
    expect(score).toMatchObject({ words: 4, wordEdits: 3, names: 1, namesRight: 0, namesExtra: 1 });
  });
});

it('counts a line that repeats the one before it', () => {
  expect(countRepeats([{ text: 'Ako.' }, { text: ' ako' }, { text: 'ikaw' }, { text: '' }])).toBe(
    1
  );
});
