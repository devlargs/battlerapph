import {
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

/** "nong panama ng munti dyan" to nong, pa, na, ma, ng, mun, ti, dyan: a first guess. */
export function splitIntoSyllables(text: string): string[] {
  return (text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []).flatMap(splitWord);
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

/** "O-A-I" and "oai" both to O, A, I. Anything that is not a vowel comes back as it is. */
export function parseSounds(input: string): string[] {
  return [...input.toUpperCase().replace(/[\s,-]/g, '')];
}

export function isSound(sound: string): boolean {
  return /^[AEIOU]$/.test(sound);
}

const SAME_SOUND: Record<string, string> = { E: 'I', U: 'O' };

/** Null for a sound nobody knows, which rhymes with nothing. */
function toRhymeKey(sound: string): string | null {
  return isSound(sound) ? (SAME_SOUND[sound] ?? sound) : null;
}

function soundOf(syllable: EditableRhymeSyllable): string {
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
