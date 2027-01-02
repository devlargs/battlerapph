import { describe, expect, it } from 'vitest';
import {
  fitRhymeTags,
  getRhymeSyllablesByLineId,
  resolveSyllableSpans,
  RHYME_COLORS,
  splitTextByRhymes,
  type EditableRhymeSyllable,
} from '@/pages/Verses/lib/rhyme-tags';

describe('resolveSyllableSpans', () => {
  it('finds each syllable in the line', () => {
    expect(resolveSyllableSpans('So fresh at juicy', ['fresh', 'at', 'jui', 'cy'])).toEqual([
      { word: 'fresh', start: 3, end: 8 },
      { word: 'at', start: 9, end: 11 },
      { word: 'jui', start: 12, end: 15 },
      { word: 'cy', start: 15, end: 17 },
    ]);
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

  it('lets a syllable run from one word into the next', () => {
    expect(resolveSyllableSpans('sining sa iyong stilo', ['i', 'yongs', 'ti', 'lo'])).toEqual([
      { word: 'i', start: 10, end: 11 },
      { word: 'yong s', start: 11, end: 17 },
      { word: 'ti', start: 17, end: 19 },
      { word: 'lo', start: 19, end: 21 },
    ]);
    expect(resolveSyllableSpans('Iyong, stilo', ['yongs', 'ti'])?.[0].word).toBe('yong, s');
    expect(resolveSyllableSpans('iyong stilo', ['i', 'yongs', 'ti', 'la'])).toBeNull();
  });

  it('prefers syllables that are in the line unbroken', () => {
    expect(resolveSyllableSpans('tong s tilo, tong stilo', ['tong', 'stilo'])?.[0].start).toBe(13);
  });

  it('reads punctuation in a syllable as it is', () => {
    expect(resolveSyllableSpans('ano (ba) to?', ['(ba)', 'to?'])?.[0].start).toBe(4);
    expect(resolveSyllableSpans('ano ba', ['a.o'])).toBeNull();
  });

  it('finds nothing when a syllable is missing or out of order', () => {
    expect(resolveSyllableSpans('munti dyan', ['dyan', 'mun'])).toBeNull();
  });
});

describe('splitTextByRhymes', () => {
  const text = 'ulol hindi to pakuntian';
  const colored = (parts: string[]): EditableRhymeSyllable[] =>
    resolveSyllableSpans(text, parts)!.map((span, index) => ({
      ...span,
      color: RHYME_COLORS[index]!.id,
    }));
  const syllables = colored(['pa', 'kun', 'ti', 'an']);
  const marked = (lineText: string, spans = syllables) =>
    splitTextByRhymes(lineText, spans)
      .filter((part) => part.color)
      .map((part) => part.text);

  it('marks the syllables of every tag and keeps the whole text', () => {
    const ulol = colored(['u', 'lol']);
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

describe('fitRhymeTags', () => {
  const text = 'at pakuntian';
  const tag = {
    id: 't1',
    lineId: 4,
    syllables: resolveSyllableSpans(text, ['pa', 'kun', 'ti', 'an'])!.map((span, index) => ({
      ...span,
      color: RHYME_COLORS[index].id,
      sound: 'AUIA'[index],
    })),
  };

  it('returns the same tags while they fit', () => {
    const tags = [tag];
    expect(fitRhymeTags(tags, [{ id: 4, text }])).toBe(tags);
  });

  it('moves a multi with its syllables and keeps its colours and sounds', () => {
    const longer = `Pare, ${text}`;
    const [moved] = fitRhymeTags([tag], [{ id: 4, text: longer }]);
    expect(moved.syllables.map(({ start, end }) => longer.slice(start, end))).toEqual([
      'pa',
      'kun',
      'ti',
      'an',
    ]);
    expect(moved.syllables.map(({ color, sound }) => [color, sound])).toEqual(
      tag.syllables.map(({ color, sound }) => [color, sound])
    );
  });

  it('removes a multi whose words were replaced, and no other', () => {
    const other = { ...tag, id: 't2', lineId: 5 };
    expect(
      fitRhymeTags(
        [tag, other],
        [
          { id: 4, text: 'iba na ito' },
          { id: 5, text },
        ]
      )
    ).toEqual([other]);
  });
});
