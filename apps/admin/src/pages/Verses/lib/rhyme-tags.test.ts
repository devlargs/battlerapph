import { describe, expect, it } from 'vitest';
import { resolveSyllableSpans, RHYME_COLORS } from '@/pages/Verses/lib/rhyme-tags';

describe('resolveSyllableSpans', () => {
  it('gives syllables the palette colours in order', () => {
    expect(resolveSyllableSpans('So fresh at juicy', ['fresh', 'at', 'jui', 'cy'])).toEqual([
      { word: 'fresh', color: 'red', start: 3, end: 8 },
      { word: 'at', color: 'blue', start: 9, end: 11 },
      { word: 'jui', color: 'green', start: 12, end: 15 },
      { word: 'cy', color: 'purple', start: 15, end: 17 },
    ]);
  });

  it('starts again from the first colour after the last', () => {
    const parts = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const colors = resolveSyllableSpans('abcdefgh', parts)?.map((syllable) => syllable.color);
    expect(colors).toEqual([...RHYME_COLORS.map((color) => color.id), 'red']);
  });
});
