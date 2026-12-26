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

  it.each([
    ['Pag sinabing Bataan, anong panama ng munti dyan?', 'ng-mun-ti-dyan', 'ng munti dyan'],
    [
      'Anim daw yung winning streak at undefeated daw tong Keelan',
      'daw-tong-kee-lan',
      'daw tong Keelan',
    ],
    ['Speaking of mataba, nakita ko yung baby pics ni Crazy Mix', 'ba-by-pics', 'baby pics'],
  ])('keeps the syllables close together in "%s"', (text, phrase, expected) => {
    const spans = resolveSyllableSpans(text, phrase.split('-'));
    expect(text.slice(spans?.[0].start, spans?.at(-1)?.end)).toBe(expected);
  });

  it('uses the first of equally close places', () => {
    expect(resolveSyllableSpans('munti at munti', ['mun', 'ti'])?.[0].start).toBe(0);
  });

  it('finds nothing when a syllable is missing or out of order', () => {
    expect(resolveSyllableSpans('munti dyan', ['dyan', 'mun'])).toBeNull();
  });
});
