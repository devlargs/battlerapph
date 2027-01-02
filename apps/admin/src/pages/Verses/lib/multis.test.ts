import { describe, expect, it } from 'vitest';
import {
  addMulti,
  colorMulti,
  createSoundBook,
  getCorrections,
  getEntryProblem,
  guessSound,
  parseSounds,
  readSyllables,
  splitIntoSyllables,
  toHyphenPhrase,
  toPhraseKey,
} from '@/pages/Verses/lib/multis';
import { RHYME_COLORS, type EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const lines = Array.from({ length: 60 }, (_, id) => ({ id }) as EditableVerseLine);

function multi(
  lineId: number,
  phrase: string,
  sounds: string | null,
  colors: string
): EditableLineRhymeTag {
  let start = 0;
  return {
    id: `${lineId}-${phrase}`,
    lineId,
    syllables: phrase.split('-').map((word, index) => {
      const syllable = {
        word,
        color: colors.split(' ')[index] as (typeof RHYME_COLORS)[number]['id'],
        start,
        end: start + word.length,
        ...(sounds ? { sound: parseSounds(sounds)[index] } : {}),
      };
      start = syllable.end;
      return syllable;
    }),
  };
}

const color = (sounds: string, lineId: number, tags: EditableLineRhymeTag[]) =>
  colorMulti(parseSounds(sounds), lineId, tags, lines);

describe('splitIntoSyllables', () => {
  it.each([
    ['nong panama ng munti dyan', 'nong-pa-na-ma-ng-mun-ti-dyan'],
    ['daw tong Keelan', 'daw-tong-Kee-lan'],
    ['yabang, pa kundiyan', 'ya-bang-pa-kun-di-yan'],
    ['tong lalaban ng gulpihan,', 'tong-la-la-ban-ng-gul-pi-han'],
    ['pakuntian', 'pa-kun-ti-an'],
    ['vet ng pussy.', 'vet-ng-pu-ssy'],
    ['bentapuri', 'ben-ta-pu-ri'],
    ['hev sa Q C', 'hev-sa-Q-C'],
    ['hev sa QC', 'hev-sa-Q-C'],
    ['red jacuzzi', 'red-ja-cu-zzi'],
    ["ito'y mangga", "i-to'y-mang-ga"],
    ['...', ''],
  ])('splits "%s"', (text, expected) => {
    expect(splitIntoSyllables(text).join('-')).toBe(expected);
  });
});

describe('guessSound', () => {
  it('reads the vowel, "ng", a final "y" and single letters', () => {
    const guess = (phrase: string) => phrase.split('-').map(guessSound).join('');
    expect(guess('nong-pa-na-ma-ng-mun-ti-dyan')).toBe('OAAAAUIA');
    expect(guess('hev-sa-Q-C')).toBe('EAUI');
    expect(guess('ssy-kay-15')).toBe('IA?');
  });
});

describe('colorMulti', () => {
  const first = multi(
    10,
    'nong-pa-na-ma-ng-mun-ti-dyan',
    'O-A-A-A-A-O-I-A',
    'green orange pink red blue green purple cyan'
  );

  it('gives a multi with the same sounds the same colours', () => {
    const { colors, match } = color('O-A-A-A-A-O-I-A', 14, [first]);
    expect(colors).toEqual(first.syllables.map((syllable) => syllable.color));
    expect(match).toEqual({ tag: first, syllableCount: 8 });
  });

  it('matches a shorter multi from its last syllable, with E as I and U as O', () => {
    expect(color('A-U-E-A', 11, [first]).colors).toEqual(['blue', 'green', 'purple', 'cyan']);
  });

  it('prefers the longest match nearby, and a nearby one over one far away', () => {
    const short = multi(11, 'daw-tong-kee-lan', 'AOIA', 'blue green purple cyan');
    expect(color('A-A-A-O-I-A', 12, [first, short]).match).toEqual({
      tag: first,
      syllableCount: 6,
    });
    expect(color('A-A-A-O-I-A', 27, [first, short]).match?.tag).toBe(short);
    expect(color('A-A-A-O-I-A', 50, [first, short]).match?.tag).toBe(first);
  });

  it('compares multis saved without sounds by their spelling', () => {
    const old = multi(3, 'vet-ng-pu-ssy', null, 'red blue green purple');
    expect(color('I-A-U-I', 4, [old]).colors).toEqual(['red', 'blue', 'green', 'purple']);
  });

  it('gives a new rhyme palette colours its neighbours do not use', () => {
    const near = multi(3, 'vet-ng-pu-ssy', 'IAUI', 'red blue green purple');
    expect(color('I-A-U-I', 4, []).colors).toEqual(['red', 'blue', 'green', 'purple']);
    expect(color('I-A-O', 4, [near])).toEqual({
      colors: ['cyan', 'orange', 'pink'],
      match: null,
    });
    expect(color('I-A-O', 40, [near]).colors).toEqual(['red', 'blue', 'green']);
  });

  it('gives the syllables before the rhyming end colours that end does not use', () => {
    const near = multi(3, 'daw-tong-kee-lan', 'AOIA', 'red blue green purple');
    expect(color('O-A-A-O-I-A', 4, [near]).colors).toEqual([
      'cyan',
      'orange',
      'red',
      'blue',
      'green',
      'purple',
    ]);
  });

  it('repeats a colour of the same sound when it runs out', () => {
    const { colors } = color('O-A-A-A-A-O-I-A', 1, []);
    expect(new Set(colors.slice(1)).size).toBe(7);
    expect(colors[0]).toBe(colors[5]);

    const long = color('AAAAAAAAAAAAAAAA', 1, []).colors;
    expect(long).toHaveLength(16);
    expect(long.every((id, index) => id !== long[index + 1])).toBe(true);
  });

  it('rhymes nothing with an unknown sound or a single equal one', () => {
    const near = multi(3, '15-16', '??', 'red blue');
    expect(color('??', 4, [near]).match).toBeNull();
    expect(color('I-A', 4, [multi(3, 'to-ya', 'OA', 'red blue')]).match).toBeNull();
  });
});

describe('addMulti', () => {
  it('replaces the multis of its line it overlaps and keeps the others', () => {
    const old = multi(1, 'pa-kun', 'AO', 'red blue');
    const otherLine = multi(2, 'pa-kun', 'AO', 'red blue');
    const added = multi(1, 'pakun-ti', 'AI', 'red blue');
    expect(addMulti([old, otherLine], added)).toEqual([otherLine, added]);

    const after = {
      ...old,
      syllables: old.syllables.map((syllable) => ({
        ...syllable,
        start: syllable.start + 20,
        end: syllable.end + 20,
      })),
    };
    expect(addMulti([after], added)).toEqual([after, added]);
  });
});

const entry = (phrase: string, syllables: string, sounds: string) => ({
  phrase,
  syllables: syllables.split('-'),
  sounds: sounds.split('-'),
});
const book = createSoundBook([
  entry('imagery', 'i-mage-ry', 'I-I-I'),
  entry('blades', 'blades', 'E'),
  entry('chaos', 'cha-os', 'E-O'),
  entry('blades of chaos', 'blades-of-cha-os', 'E-O-E-O'),
  entry('cut', 'cut', 'A'),
]);
const said = (text: string, sounds = book) => {
  const syllables = readSyllables(text, sounds);
  return [toHyphenPhrase(syllables), syllables.map(({ sound }) => sound).join('-')];
};

describe('readSyllables', () => {
  it.each([
    ['yung imagery', 'yung-i-mage-ry', 'U-I-I-I'],
    ['Blades of Chaos', 'Blades-of-Cha-os', 'E-O-E-O'],
    ['BLADES, of  chaos!', 'BLADES-of-cha-os', 'E-O-E-O'],
    ['chaos', 'cha-os', 'E-O'],
    ['cute', 'cu-te', 'U-E'],
  ])('reads "%s" with the entries', (text, phrase, sounds) => {
    expect(said(text)).toEqual([phrase, sounds]);
  });

  it('uses the entry with the most words where entries overlap', () => {
    const overlapping = createSoundBook([
      entry('blades', 'blades', 'E'),
      entry('blades of chaos', 'blades-of-cha-os', 'I-O-I-O'),
    ]);
    expect(said('blades of chaos', overlapping)[1]).toBe('I-O-I-O');
  });

  it('guesses from the spelling without entries', () => {
    expect(said('Blades of Chaos', createSoundBook([]))).toEqual([
      'Bla-des-of-Cha-os',
      'A-E-O-A-O',
    ]);
  });

  it('places every syllable on its own text', () => {
    const text = 'Ang imagery, blades of chaos';
    readSyllables(text, book).forEach(({ word, start, end }) =>
      expect(text.slice(start, end)).toBe(word)
    );
  });
});

describe('multi sound entries', () => {
  it('treats phrases that differ in case, punctuation or spaces as one', () => {
    expect(toPhraseKey('  Blades  of-Chaos! ')).toBe('blades of chaos');
    expect(toPhraseKey("It’o'y")).toBe('itoy');
  });

  it.each([
    [entry('imagery', 'i-mage-ry', 'I-I-I'), null],
    [entry('imagery', 'i-mage-ry', 'I-I'), '3 syllables need 3 sounds; there are 2.'],
    [entry('imagery', 'i-mij-ry', 'I-I-I'), 'The syllables do not spell “imagery”.'],
    [entry('cut', 'cut', 'X'), 'Each sound is A, E, I, O or U.'],
    [entry(' ', '', ''), 'Enter a word or phrase.'],
  ])('checks %o', (value, problem) => {
    expect(getEntryProblem(value)).toBe(problem);
  });
});

describe('getCorrections', () => {
  const none = createSoundBook([]);
  const place = (text: string, parts: [string, string][]) => {
    let from = 0;
    return parts.map(([word, sound]) => {
      const start = text.indexOf(word, from);
      from = start + word.length;
      return { word, sound, start, end: from };
    });
  };

  it('gives one entry per corrected word, and the book then reads it that way', () => {
    const text = 'Blades of Chaos';
    const corrections = getCorrections(
      text,
      place(text, [
        ['Blades', 'E'],
        ['of', 'O'],
        ['Cha', 'E'],
        ['os', 'O'],
      ]),
      none
    );
    expect(corrections).toEqual([entry('blades', 'blades', 'E'), entry('chaos', 'cha-os', 'E-O')]);
    expect(said('chaos', createSoundBook(corrections))[1]).toBe('E-O');
  });

  it('joins the words a syllable runs across', () => {
    const text = 'iyong stilo';
    expect(
      getCorrections(
        text,
        place(text, [
          ['i', 'I'],
          ['yong s', 'O'],
          ['ti', 'I'],
          ['lo', 'O'],
        ]),
        none
      )
    ).toEqual([entry('iyong stilo', 'i-yongs-ti-lo', 'I-O-I-O')]);
  });

  it('leaves out words that are only partly covered or unchanged', () => {
    expect(getCorrections('chaos', place('chaos', [['os', 'A']]), none)).toEqual([]);
    expect(getCorrections('chaos', readSyllables('chaos'), none)).toEqual([]);
  });
});
