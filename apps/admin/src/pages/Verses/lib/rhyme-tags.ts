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

function findSyllableStarts(lowerText: string, lowerParts: string[], from: number) {
  const starts: number[] = [];
  let cursor = from;
  for (const part of lowerParts) {
    const start = lowerText.indexOf(part, cursor);
    if (start === -1) {
      return null;
    }
    starts.push(start);
    cursor = start + part.length;
  }
  return starts;
}

/**
 * Resolve syllable spans in line text (case-insensitive, in order), at the place where they are
 * closest together: a short first syllable often also appears earlier in the line.
 */
export function resolveSyllableSpans(lineText: string, parts: string[]): SyllableSpan[] | null {
  if (parts.length === 0) {
    return null;
  }

  const lowerText = lineText.toLowerCase();
  const lowerParts = parts.map((part) => part.toLowerCase());
  let closest: number[] | null = null;
  let closestDistance = Infinity;

  let starts = findSyllableStarts(lowerText, lowerParts, 0);
  while (starts) {
    const distance = starts[starts.length - 1] - starts[0];
    if (distance < closestDistance) {
      closest = starts;
      closestDistance = distance;
    }
    starts = findSyllableStarts(lowerText, lowerParts, starts[0] + 1);
  }

  return (
    closest?.map((start, index) => ({
      word: parts[index],
      start,
      end: start + lowerParts[index].length,
    })) ?? null
  );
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
