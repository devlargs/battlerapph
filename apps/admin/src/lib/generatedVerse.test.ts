import { describe, expect, it } from 'vitest';
import { buildSaveBattleVersesArgs } from '@/api/verse-normalization';
import {
  barLengthLimit,
  cleanTranscriptText,
  findVerseGaps,
  formatVerseGaps,
  segmentsToVerseLines,
  type WhisperSegment,
} from './generatedVerse';

const segment = (text: string, from: number, to = from + 2000): WhisperSegment => ({
  text,
  offsets: { from, to },
});

/** Tokens as whisper.cpp writes them: a leading space starts a word. */
const tokens = (...entries: [string, number][]) =>
  entries.map(([text, from]) => ({ text, offsets: { from, to: from + 100 } }));

describe('segmentsToVerseLines', () => {
  it('stores a segment in the line format', () => {
    const [line, ...rest] = segmentsToVerseLines([segment(' ako ang hari', 12340)]);

    expect(rest).toEqual([]);
    expect(line).toEqual({
      id: 1,
      uid: expect.stringMatching(/^vln_[0-9a-f-]{36}$/),
      timestamp: 12.34,
      roundNumber: null,
      speaker: 'Unassigned',
      text: 'ako ang hari',
    });
    expect(line).not.toHaveProperty('hidden');
  });

  it('numbers lines from 1 in time order, each with its own uid', () => {
    const lines = segmentsToVerseLines([
      segment('una', 1004),
      segment('pangalawa', 2500),
      segment('pangatlo', 61999),
    ]);

    expect(lines.map((line) => line.id)).toEqual([1, 2, 3]);
    expect(lines.map((line) => line.timestamp)).toEqual([1, 2.5, 62]);
    expect(new Set(lines.map((line) => line.uid)).size).toBe(3);
  });

  it('removes noise tags, extra whitespace and trailing periods', () => {
    const [line] = segmentsToVerseLines([segment('  [Music]  ikaw ay   talo. ', 0)]);
    expect(line.text).toBe('ikaw ay talo');
  });

  it('keeps other punctuation and casing', () => {
    expect(cleanTranscriptText(' Teka, sino ka? Si J.Co ba ♪ *laughs* yan...')).toBe(
      'Teka, sino ka? Si J.Co ba yan'
    );
    expect(cleanTranscriptText('Ano?!')).toBe('Ano?!');
  });

  it('makes no line for a segment that is only noise', () => {
    expect(segmentsToVerseLines([segment('(applause)', 0), segment(' ♪♪ ', 3000)])).toEqual([]);
  });

  it('keeps the first of a repeated line', () => {
    const lines = segmentsToVerseLines([
      segment('salamat po', 5000),
      segment('Salamat po.', 7000),
      segment(' salamat po', 9000),
      segment('ingay!', 11000),
      segment('salamat po', 13000),
    ]);

    expect(lines.map((line) => [line.text, line.timestamp])).toEqual([
      ['salamat po', 5],
      ['ingay!', 11],
      ['salamat po', 13],
    ]);
  });

  it('splits a long segment at word boundaries, timed by its words', () => {
    const lines = segmentsToVerseLines(
      [
        {
          text: ' ako ang hari ng tugma. ikaw ang talo dito',
          offsets: { from: 10000, to: 16000 },
          tokens: [
            { text: '[_BEG_]' },
            ...tokens(
              [' ako', 10000],
              [' ang', 10400],
              [' ha', 10800],
              ['ri', 11000],
              [' ng', 11300],
              [' tug', 11600],
              ['ma', 11900],
              ['.', 12100],
              [' ikaw', 13250],
              [' ang', 13700],
              [' talo', 14100],
              [' dito', 14600]
            ),
            { text: '[_TT_300]' },
          ],
        },
      ],
      { maxLength: 22 }
    );

    expect(lines.map((line) => [line.id, line.text, line.timestamp])).toEqual([
      [1, 'ako ang hari ng tugma.', 10],
      [2, 'ikaw ang talo dito', 13.25],
    ]);
    expect(lines.every((line) => line.text.length <= 22)).toBe(true);
  });

  it('spreads the times evenly when Whisper gives no word times', () => {
    const lines = segmentsToVerseLines(
      [segment('isa dalawa tatlo apat lima anim pito walo siyam', 20000, 26000)],
      { maxLength: 16 }
    );

    expect(lines.map((line) => line.text)).toEqual([
      'isa dalawa tatlo',
      'apat lima anim',
      'pito walo siyam',
    ]);
    expect(lines.map((line) => line.timestamp)).toEqual([20, 22, 24]);
  });

  it('ignores a word time outside its segment', () => {
    const lines = segmentsToVerseLines(
      [
        {
          text: 'isa dalawa tatlo apat',
          offsets: { from: 4000, to: 8000 },
          tokens: tokens([' isa', 4000], [' dalawa', 4500], [' tatlo', 90000], [' apat', 90500]),
        },
      ],
      { maxLength: 12 }
    );

    expect(lines.map((line) => line.text)).toEqual(['isa dalawa', 'tatlo apat']);
    expect(lines.map((line) => line.timestamp)).toEqual([4, 6]);
  });

  it('keeps a bar whole when Whisper only ran past its cut to finish a word', () => {
    const bar = 'Itinapat kay Rambo, pwes ibang uri ng digmaan iyong napasukan';
    expect(bar.length).toBe(61);
    expect(barLengthLimit(60)).toBe(72);

    expect(segmentsToVerseLines([segment(bar, 170600, 174900)]).map((line) => line.text)).toEqual([
      bar,
    ]);
    expect(
      segmentsToVerseLines([segment(`${bar} ${bar}`, 0, 8000)]).map((line) => line.text)
    ).toEqual([bar, bar]);
  });

  it('leaves a word longer than the limit whole', () => {
    const lines = segmentsToVerseLines([segment('nakakapagpabagabag ka', 0)], { maxLength: 10 });
    expect(lines.map((line) => line.text)).toEqual(['nakakapagpabagabag', 'ka']);
  });

  it('passes the verse save validation', () => {
    const lines = segmentsToVerseLines([
      segment('[Music]', 0),
      segment(' Unang bara ko.', 1500),
      segment(' Pangalawang bara', 4200),
    ]);

    const args = buildSaveBattleVersesArgs(
      'btl_1',
      { verses: lines, expectedRevision: 0 },
      [],
      new Set()
    );

    expect(args.p_verses).toEqual(lines);
    expect(args.p_verse_groups).toBeNull();
    expect(args.p_rhyme_tags).toBeNull();
    expect(args.p_references).toBeNull();
  });
});

describe('findVerseGaps', () => {
  const at = (...times: number[]) => times.map((timestamp) => ({ timestamp }));

  it('finds a transcript that stops before the video does', () => {
    const gaps = findVerseGaps(at(30, 80, 130), { from: 0, to: 2125.86 });
    expect(gaps).toEqual([{ from: 130, to: 2125.86 }]);
    expect(formatVerseGaps(gaps)).toBe('2:10 to 35:25');
  });

  it('finds a late start and a hole, from 60 seconds on', () => {
    expect(findVerseGaps(at(1060, 1119, 1179), { from: 1000, to: 1200 })).toEqual([
      { from: 1000, to: 1060 },
      { from: 1119, to: 1179 },
    ]);
  });

  it('finds nothing in a full transcript', () => {
    expect(findVerseGaps(at(20, 70, 125), { from: 0, to: 180 })).toEqual([]);
  });
});
