export const RHYME_COLORS = [
  { id: 'red', label: 'Red', hex: '#ef4444' },
  { id: 'blue', label: 'Blue', hex: '#3b82f6' },
  { id: 'green', label: 'Green', hex: '#22c55e' },
  { id: 'purple', label: 'Purple', hex: '#a855f7' },
  { id: 'cyan', label: 'Cyan', hex: '#06b6d4' },
  { id: 'orange', label: 'Orange', hex: '#f97316' },
  { id: 'pink', label: 'Pink', hex: '#ec4899' },
] as const;

export type RhymeColorId = (typeof RHYME_COLORS)[number]['id'];

export type SyllableSpan = { word: string; start: number; end: number };

export type EditableRhymeSyllable = SyllableSpan & {
  color: RhymeColorId;
  /** The vowel it is said with; missing on multis tagged before sounds were kept. */
  sound?: string;
};

export type EditableLineRhymeTag = {
  id: string;
  lineId: number;
  syllables: EditableRhymeSyllable[];
};

export function createRhymeTagId(): string {
  return crypto.randomUUID();
}

export function mapApiRhymeTags(
  rhymeTags:
    | Array<{
        id: string;
        lineId: number;
        syllables: Array<{
          word: string;
          color: string;
          start: number;
          end: number;
          sound?: string;
        }>;
      }>
    | null
    | undefined
): EditableLineRhymeTag[] {
  return (rhymeTags ?? []).map((tag) => ({
    id: tag.id,
    lineId: tag.lineId,
    syllables: tag.syllables.map((syllable) => ({
      word: syllable.word,
      color: syllable.color as RhymeColorId,
      start: syllable.start,
      end: syllable.end,
      sound: syllable.sound,
    })),
  }));
}

export function toRhymeTagInput(tags: EditableLineRhymeTag[]) {
  return tags.map((tag) => ({
    id: tag.id.trim(),
    lineId: tag.lineId,
    syllables: tag.syllables.map((syllable) => ({
      word: syllable.word.trim(),
      color: syllable.color,
      start: syllable.start,
      end: syllable.end,
      sound: syllable.sound,
    })),
  }));
}

export function parseHyphenPhrase(phrase: string): string[] {
  return phrase
    .split('-')
    .map((part) => part.trim())
    .filter(Boolean);
}

/** With `acrossWords`, "yongs" also matches the "yong s" of "iyong stilo". */
function toSyllablePattern(part: string, acrossWords: boolean): RegExp {
  const letters = [...part].map((letter) => letter.replace(/[\\^$.*+?()[\]{}|/]/, '\\$&'));
  return new RegExp(letters.join(acrossWords ? '[^\\p{L}\\p{N}]*' : ''), 'giu');
}

function findSyllables(text: string, patterns: RegExp[], parts: string[], from: number) {
  const spans: SyllableSpan[] = [];
  let cursor = from;
  for (const [index, pattern] of patterns.entries()) {
    pattern.lastIndex = cursor;
    const match = pattern.exec(text);
    if (!match) {
      return null;
    }
    const [found] = match;
    cursor = match.index + found.length;
    // Across words, the word is the line's own text: it has to match its position when saved.
    const word = found.length === parts[index]!.length ? parts[index]! : found;
    spans.push({ word, start: match.index, end: cursor });
  }
  return spans;
}

function findClosestSyllables(text: string, parts: string[], acrossWords: boolean) {
  const patterns = parts.map((part) => toSyllablePattern(part, acrossWords));
  let closest: SyllableSpan[] | null = null;
  let closestDistance = Infinity;

  let spans = findSyllables(text, patterns, parts, 0);
  while (spans) {
    const distance = spans.at(-1)!.start - spans[0]!.start;
    if (distance < closestDistance) {
      closest = spans;
      closestDistance = distance;
    }
    spans = findSyllables(text, patterns, parts, spans[0]!.start + 1);
  }
  return closest;
}

/**
 * Resolve syllable spans in line text (case-insensitive, in order), at the place where they are
 * closest together: a short first syllable often also appears earlier in the line. Only when they
 * are not there unbroken may a syllable run from one word into the next.
 */
export function resolveSyllableSpans(lineText: string, parts: string[]): SyllableSpan[] | null {
  if (parts.length === 0) {
    return null;
  }
  return (
    findClosestSyllables(lineText, parts, false) ?? findClosestSyllables(lineText, parts, true)
  );
}

/**
 * Puts multis back on their syllables after their line's text changed. One whose syllables are
 * gone is left out. Returns the same array when every multi still fits.
 */
export function fitRhymeTags(
  tags: EditableLineRhymeTag[],
  lines: { id: number; text: string }[]
): EditableLineRhymeTag[] {
  const textById = new Map(lines.map((line) => [line.id, line.text]));
  let hasChanged = false;
  const fitted = tags.flatMap((tag) => {
    const text = textById.get(tag.lineId);
    const fits = ({ word, start, end }: SyllableSpan) =>
      text!.slice(start, end).toLowerCase() === word.trim().toLowerCase();
    if (text === undefined || tag.syllables.every(fits)) {
      return [tag];
    }
    hasChanged = true;
    const spans = resolveSyllableSpans(
      text,
      tag.syllables.map((syllable) => syllable.word.trim())
    );
    return spans
      ? [{ ...tag, syllables: tag.syllables.map((item, index) => ({ ...item, ...spans[index] })) }]
      : [];
  });
  return hasChanged ? fitted : tags;
}

/** Every line's syllables, from all its tags, in the order they appear in the text. */
export function getRhymeSyllablesByLineId(
  tags: EditableLineRhymeTag[]
): Map<number, EditableRhymeSyllable[]> {
  const byLineId = new Map<number, EditableRhymeSyllable[]>();
  for (const tag of tags) {
    byLineId.set(tag.lineId, [...(byLineId.get(tag.lineId) ?? []), ...tag.syllables]);
  }
  for (const syllables of byLineId.values()) {
    syllables.sort((a, b) => a.start - b.start || a.end - b.end);
  }
  return byLineId;
}

export type RhymeTextPart = { text: string; start: number; color?: RhymeColorId };

/**
 * Split a line at its syllables (sorted by position). As on the website, a syllable that starts
 * inside an earlier one is skipped; so is one whose position no longer covers its word.
 */
export function splitTextByRhymes(
  lineText: string,
  syllables: EditableRhymeSyllable[]
): RhymeTextPart[] {
  const parts: RhymeTextPart[] = [];
  let cursor = 0;
  for (const { word, color, start, end } of syllables) {
    const text = lineText.slice(start, end);
    if (start < cursor || !text || text.toLowerCase() !== word.trim().toLowerCase()) {
      continue;
    }
    if (start > cursor) {
      parts.push({ text: lineText.slice(cursor, start), start: cursor });
    }
    parts.push({ text, start, color });
    cursor = end;
  }
  if (cursor < lineText.length) {
    parts.push({ text: lineText.slice(cursor), start: cursor });
  }
  return parts;
}

export function getRhymeColorHex(colorId: string): string {
  return RHYME_COLORS.find((color) => color.id === colorId)?.hex ?? '#94a3b8';
}

export function remapRhymeTagLineIds(
  tags: EditableLineRhymeTag[],
  idMap: Map<number, number>
): EditableLineRhymeTag[] {
  return tags.map((tag) => ({
    ...tag,
    lineId: idMap.get(tag.lineId) ?? tag.lineId,
  }));
}

export function removeRhymeTagsForLineIds(
  tags: EditableLineRhymeTag[],
  lineIds: Set<number>
): EditableLineRhymeTag[] {
  return tags.filter((tag) => !lineIds.has(tag.lineId));
}
