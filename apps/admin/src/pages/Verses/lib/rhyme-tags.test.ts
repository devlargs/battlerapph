import { describe, expect, it } from 'vitest';
import {
  getRhymeSyllablesByLineId,
  resolveSyllableSpans,
  RHYME_COLORS,
  splitTextByRhymes,
} from '@/pages/Verses/lib/rhyme-tags';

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

describe('splitTextByRhymes', () => {
  const text = 'ulol hindi to pakuntian';
  const syllables = resolveSyllableSpans(text, ['pa', 'kun', 'ti', 'an'])!;
  const marked = (lineText: string, spans = syllables) =>
    splitTextByRhymes(lineText, spans)
      .filter((part) => part.color)
      .map((part) => part.text);

  it('marks the syllables of every tag and keeps the whole text', () => {
    const ulol = resolveSyllableSpans(text, ['u', 'lol'])!;
    const spans = getRhymeSyllablesByLineId([
      { id: 'a', lineId: 7, syllables },
      { id: 'b', lineId: 7, syllables: ulol },
    ]).get(7)!;
    expect(marked(text, spans)).toEqual(['u', 'lol', 'pa', 'kun', 'ti', 'an']);
    expect(
      splitTextByRhymes(text, spans)
        .map((part) => part.text)
        .join('')
    ).toBe(text);
  });

  it('skips syllables that no longer cover their word', () => {
    expect(marked('ulol hindi to pakunxian')).toEqual(['pa', 'kun', 'an']);
    expect(marked('ulol')).toEqual([]);
  });

  it('skips a syllable that starts inside an earlier one', () => {
    const [pa, ...rest] = syllables;
    const paku = { ...pa!, word: 'paku', end: pa!.start + 4 };
    expect(marked(text, [paku, ...rest])).toEqual(['paku', 'ti', 'an']);
  });
});
