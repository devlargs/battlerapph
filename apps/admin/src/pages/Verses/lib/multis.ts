import {
  resolveSyllableSpans,
  RHYME_COLORS,
  type EditableLineRhymeTag,
  type EditableRhymeSyllable,
  type RhymeColorId,
  type SyllableSpan,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/** Multis this many lines apart are read together, so they are matched and kept distinct first. */
export const NEARBY_LINES = 16;
/** One equal sound is a coincidence; two at the end are a rhyme. */
const SHORTEST_RHYME = 2;
export const UNKNOWN_SOUND = '?';

const VOWEL_GROUP = /ee|ea|ei|ie|oo|ou|[aeiou]/y;
const CONSONANT = /ng|ts|ch|sh|th|ph|wh|ck|([^aeiou])\1|[^aeiou]/y;

function matchAt(pattern: RegExp, text: string, index: number) {
  pattern.lastIndex = index;
  return pattern.exec(text)?.[0] ?? null;
}

type Letters = { text: string; isVowel: boolean };

/** A "y" with no vowel beside it is one ("pussy"); in "yabang" and "ito'y" it is not. */
function toLetterGroups(word: string): Letters[] {
  const lower = word.toLowerCase();
  const groups: Letters[] = [];
  let index = 0;
  while (index < word.length) {
    const isVowelY =
      lower[index] === 'y' &&
      !/[aeiou'’]/.test(lower[index - 1] ?? '') &&
      !/[aeiou]/.test(lower[index + 1] ?? '');
    const vowel = isVowelY ? 'y' : matchAt(VOWEL_GROUP, lower, index);
    const length = (vowel ?? matchAt(CONSONANT, lower, index) ?? lower[index]!).length;
    groups.push({ text: word.slice(index, index + length), isVowel: vowel !== null });
    index += length;
  }
  return groups;
}

function splitWord(word: string): string[] {
  // Spelled-out letters, as in "QC".
  if (/^[B-DF-HJ-NP-TV-Z]{2,}$/.test(word) && word !== 'NG') {
    return [...word];
  }

  const groups = toLetterGroups(word);
  const syllables: string[] = [];
  let current = '';
  let hasVowel = false;
  let consonants: string[] = [];

  for (const group of groups) {
    if (!group.isVowel) {
      consonants.push(group.text);
      continue;
    }
    if (hasVowel) {
      // One consonant starts the next syllable ("pa-na-ma"); of several, the first stays behind.
      const kept = consonants.length > 1 ? consonants.shift()! : '';
      syllables.push(current + kept);
      current = '';
    }
    current += consonants.join('') + group.text;
    consonants = [];
    hasVowel = true;
  }
  syllables.push(current + consonants.join(''));
  return syllables;
}

export type Word = { text: string; start: number; end: number };

export function getWords(text: string): Word[] {
  return [...text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)].map((match) => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
  }));
}

/** "nong panama ng munti dyan" to nong, pa, na, ma, ng, mun, ti, dyan: a first guess. */
export function splitIntoSyllables(text: string): string[] {
  return getWords(text).flatMap((word) => splitWord(word.text));
}

const LETTER_SOUNDS: Record<string, string> = Object.fromEntries(
  [
    ['A', 'ajhk'],
    ['I', 'bcdefgilmnpstvxyz'],
    ['O', 'o'],
    ['U', 'quw'],
  ].flatMap(([sound, letters]) => [...letters!].map((letter) => [letter, sound!]))
);

/** The vowel a syllable is said with, guessed from its spelling. */
export function guessSound(syllable: string): string {
  const lower = syllable.toLowerCase();
  if (lower === 'ng') {
    return 'A';
  }
  if (lower.length === 1) {
    return LETTER_SOUNDS[lower] ?? UNKNOWN_SOUND;
  }
  const vowel = /[aeiou]/.exec(lower)?.[0] ?? (lower.includes('y') ? 'i' : null);
  return vowel?.toUpperCase() ?? UNKNOWN_SOUND;
}

export type SoundedSyllable = SyllableSpan & { sound: string };

/** How a word or phrase is said in a multi, from the Multi Sounds page. */
export type MultiSoundEntry = { phrase: string; syllables: string[]; sounds: string[] };

export type SoundBook = { byPhrase: Map<string, MultiSoundEntry>; longestPhrase: number };

/** Normalises like `multi_sounds.phrase_key`: two phrases with one key are the same phrase. */
export function toPhraseKey(phrase: string): string {
  return phrase
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function createSoundBook(entries: MultiSoundEntry[]): SoundBook {
  const byPhrase = new Map(entries.map((entry) => [toPhraseKey(entry.phrase), entry]));
  return {
    byPhrase,
    longestPhrase: Math.max(0, ...[...byPhrase.keys()].map((key) => key.split(' ').length)),
  };
}

export const EMPTY_SOUND_BOOK = createSoundBook([]);

function readBySpelling(word: Word): SoundedSyllable[] {
  let start = word.start;
  return splitWord(word.text).map((syllable) => {
    const span = { word: syllable, start, end: start + syllable.length };
    start = span.end;
    return { ...span, sound: guessSound(syllable) };
  });
}

/** The entries in the text, those with the most words first; none overlap. */
function findEntries(text: string, words: Word[], book: SoundBook) {
  const keys = words.map((word) => toPhraseKey(word.text));
  const found = new Map<number, { wordCount: number; syllables: SoundedSyllable[] }>();
  const taken = new Set<number>();
  for (let wordCount = book.longestPhrase; wordCount > 0; wordCount -= 1) {
    for (let first = 0; first + wordCount <= words.length; first += 1) {
      const indexes = Array.from({ length: wordCount }, (_, offset) => first + offset);
      const entry = book.byPhrase.get(keys.slice(first, first + wordCount).join(' '));
      if (!entry || indexes.some((index) => taken.has(index))) {
        continue;
      }
      const from = words[first]!.start;
      const phrase = text.slice(from, words[first + wordCount - 1]!.end);
      const spans = resolveSyllableSpans(phrase, entry.syllables);
      if (!spans) {
        continue;
      }
      indexes.forEach((index) => taken.add(index));
      found.set(first, {
        wordCount,
        syllables: spans.map(({ start, end }, index) => ({
          word: phrase.slice(start, end),
          start: start + from,
          end: end + from,
          sound: entry.sounds[index]!,
        })),
      });
    }
  }
  return found;
}

/** The text's syllables and how each is said: from the entries, and the rest by its spelling. */
export function readSyllables(text: string, book: SoundBook = EMPTY_SOUND_BOOK): SoundedSyllable[] {
  const words = getWords(text);
  const entries = findEntries(text, words, book);
  const syllables: SoundedSyllable[] = [];
  for (let index = 0; index < words.length;) {
    const entry = entries.get(index);
    syllables.push(...(entry?.syllables ?? readBySpelling(words[index]!)));
    index += entry?.wordCount ?? 1;
  }
  return syllables;
}

/** Syllables as they are typed in the form: "yong s" is written "yongs". */
export function toHyphenPhrase(syllables: { word: string }[]): string {
  return syllables.map(({ word }) => word.replace(/[^\p{L}\p{N}'’]/gu, '')).join('-');
}

/** What is wrong with an entry, or null. */
export function getEntryProblem({ phrase, syllables, sounds }: MultiSoundEntry): string | null {
  const key = toPhraseKey(phrase).replaceAll(' ', '');
  if (!key) {
    return 'Enter a word or phrase.';
  }
  if (toPhraseKey(syllables.join('')).replaceAll(' ', '') !== key) {
    return `The syllables do not spell “${phrase.trim()}”.`;
  }
  return getSoundsProblem(syllables.length, sounds);
}

export function getSoundsProblem(syllableCount: number, sounds: string[]): string | null {
  if (sounds.length !== syllableCount) {
    return `${syllableCount} syllables need ${syllableCount} sounds; there are ${sounds.length}.`;
  }
  return sounds.every(isSound) ? null : 'Each sound is A, E, I, O or U.';
}

/**
 * The words said differently than they are read now, as entries: one per word, or one for the
 * words a syllable runs across. A word the multi only partly covers cannot be one.
 */
export function getCorrections(
  text: string,
  syllables: SoundedSyllable[],
  book: SoundBook
): MultiSoundEntry[] {
  const read = readSyllables(text, book);
  const groups: Word[] = [];
  for (const word of getWords(text)) {
    const last = groups.at(-1);
    if (last && syllables.some(({ start, end }) => start < last.end && end > word.start)) {
      last.end = word.end;
    } else {
      groups.push({ ...word });
    }
  }

  const corrections = new Map<string, MultiSoundEntry>();
  for (const { start, end } of groups) {
    const isInside = (syllable: SyllableSpan) => syllable.start >= start && syllable.end <= end;
    const toText = (list: SoundedSyllable[]) =>
      list.map((item) => `${item.start}-${item.end}${item.sound}`).join();
    const said = syllables.filter(isInside);
    const entry = {
      phrase: text.slice(start, end).toLowerCase(),
      syllables: toHyphenPhrase(said).toLowerCase().split('-'),
      sounds: said.map((syllable) => syllable.sound),
    };
    if (toText(said) !== toText(read.filter(isInside)) && !getEntryProblem(entry)) {
      corrections.set(toPhraseKey(entry.phrase), entry);
    }
  }
  return [...corrections.values()];
}

/** "O-A-I" and "oai" both to O, A, I. Anything that is not a vowel comes back as it is. */
export function parseSounds(input: string): string[] {
  return [...input.toUpperCase().replace(/[\s,-]/g, '')];
}

export function isSound(sound: string): boolean {
  return /^[AEIOU]$/.test(sound);
}

const SAME_SOUND: Record<string, string> = { E: 'I', U: 'O' };

/** Null for a sound nobody knows, which rhymes with nothing. */
export function toRhymeKey(sound: string): string | null {
  return isSound(sound) ? (SAME_SOUND[sound] ?? sound) : null;
}

export function soundOf(syllable: EditableRhymeSyllable): string {
  return syllable.sound ?? guessSound(syllable.word);
}

function countRhymingEnd(sounds: string[], others: string[]): number {
  let count = 0;
  while (count < sounds.length && count < others.length) {
    const key = toRhymeKey(sounds.at(-1 - count)!);
    if (key === null || key !== toRhymeKey(others.at(-1 - count)!)) {
      break;
    }
    count += 1;
  }
  return count;
}

export type MultiMatch = { tag: EditableLineRhymeTag; syllableCount: number };

type NearTag = { tag: EditableLineRhymeTag; distance: number };

function byDistance(lineId: number, tags: EditableLineRhymeTag[], lines: EditableVerseLine[]) {
  const indexById = new Map(lines.map((line, index) => [line.id, index]));
  const origin = indexById.get(lineId) ?? 0;
  return tags
    .map((tag): NearTag => ({
      tag,
      distance: Math.abs((indexById.get(tag.lineId) ?? Infinity) - origin),
    }))
    .sort((a, b) => a.distance - b.distance);
}

/** The multi these sounds rhyme with. */
export function findRhymingMulti(
  sounds: string[],
  lineId: number,
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): MultiMatch | null {
  return findMatch(sounds, byDistance(lineId, tags, lines));
}

function findMatch(sounds: string[], tags: NearTag[]): MultiMatch | null {
  const findLongest = (candidates: NearTag[]) => {
    let longest: MultiMatch | null = null;
    for (const { tag } of candidates) {
      const syllableCount = countRhymingEnd(sounds, tag.syllables.map(soundOf));
      if (syllableCount >= SHORTEST_RHYME && syllableCount > (longest?.syllableCount ?? 0)) {
        longest = { tag, syllableCount };
      }
    }
    return longest;
  };
  return findLongest(tags.filter((tag) => tag.distance <= NEARBY_LINES)) ?? findLongest(tags);
}

/** Palette colours: those no nearby multi uses first, then the ones used furthest away. */
function orderPalette(tags: NearTag[]): RhymeColorId[] {
  const distanceByColor = new Map<RhymeColorId, number>();
  for (const { tag, distance } of tags) {
    for (const { color } of distance <= NEARBY_LINES ? tag.syllables : []) {
      distanceByColor.set(color, Math.min(distanceByColor.get(color) ?? Infinity, distance));
    }
  }
  const rank = (color: RhymeColorId) => distanceByColor.get(color) ?? NEARBY_LINES + 1;
  return RHYME_COLORS.map((color) => color.id).sort((a, b) => rank(b) - rank(a));
}

/** The palette for a multi on this line, the colours used least nearby first. */
export function getPalette(
  lineId: number,
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): RhymeColorId[] {
  return orderPalette(byDistance(lineId, tags, lines));
}

/**
 * Colours for a new multi, one per sound. The end that rhymes with another multi takes that
 * multi's colours; the rest gets colours of its own. `tags` are the battle's other multis.
 */
export function colorMulti(
  sounds: string[],
  lineId: number,
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): { colors: RhymeColorId[]; match: MultiMatch | null } {
  const nearTags = byDistance(lineId, tags, lines);
  const match = findMatch(sounds, nearTags);
  const rhyming = match
    ? match.tag.syllables.slice(-match.syllableCount).map((syllable) => syllable.color)
    : [];

  const palette = orderPalette(nearTags);
  const headLength = sounds.length - rhyming.length;
  const unused = palette.filter((color) => !rhyming.includes(color)).slice(0, headLength);
  const colors = [...unused, ...rhyming];

  // More syllables than colours: the ones in front repeat, by sound where they can.
  while (colors.length < sounds.length) {
    const index = sounds.length - colors.length - 1;
    const key = toRhymeKey(sounds[index]!);
    const sameSound = colors.find(
      (color, offset) =>
        color !== colors[0] && key !== null && toRhymeKey(sounds[index + 1 + offset]!) === key
    );
    colors.unshift(sameSound ?? palette.find((color) => color !== colors[0])!);
  }

  return { colors, match };
}

/** Adds a multi, in place of any on its line that it overlaps: only one of them would show. */
export function addMulti(
  tags: EditableLineRhymeTag[],
  added: EditableLineRhymeTag
): EditableLineRhymeTag[] {
  return [...getOtherMultis(tags, added.lineId, added.syllables), added];
}

/** The multis that stay when one with these syllables is saved on the line. */
export function getOtherMultis(
  tags: EditableLineRhymeTag[],
  lineId: number,
  spans: SyllableSpan[]
): EditableLineRhymeTag[] {
  return tags.filter(
    (tag) =>
      tag.lineId !== lineId ||
      !tag.syllables.some((syllable) =>
        spans.some((span) => span.start < syllable.end && syllable.start < span.end)
      )
  );
}
