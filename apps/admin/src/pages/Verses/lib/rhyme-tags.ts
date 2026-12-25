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

export type EditableRhymeSyllable = {
  word: string;
  color: RhymeColorId;
  start: number;
  end: number;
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
    })),
  }));
}

export function parseHyphenPhrase(phrase: string): string[] {
  return phrase
    .split('-')
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Resolve syllable spans left-to-right in line text (case-insensitive). Each syllable starts with
 * the palette colour at its own position, wrapping after the last one.
 */
export function resolveSyllableSpans(
  lineText: string,
  parts: string[]
): EditableRhymeSyllable[] | null {
  if (parts.length === 0) {
    return null;
  }

  const lowerText = lineText.toLowerCase();
  let cursor = 0;
  const resolved: EditableRhymeSyllable[] = [];

  for (const [partIndex, part] of parts.entries()) {
    const lowerPart = part.toLowerCase();
    const index = lowerText.indexOf(lowerPart, cursor);
    if (index === -1) {
      return null;
    }
    resolved.push({
      word: part,
      color: RHYME_COLORS[partIndex % RHYME_COLORS.length].id,
      start: index,
      end: index + lowerPart.length,
    });
    cursor = index + lowerPart.length;
  }

  return resolved;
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
