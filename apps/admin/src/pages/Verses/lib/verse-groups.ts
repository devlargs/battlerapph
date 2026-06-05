import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

export type VerseTechnique =
  | 'multi'
  | 'internal-rhyme'
  | 'anagram'
  | 'palindrome'
  | 'wordplay'
  | 'double-entendre'
  | 'scheme'
  | 'alliteration'
  | 'punchline';

export type EditableVerseGroup = {
  id: string;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  label: string;
  explanation: string;
  techniques: VerseTechnique[];
};

export const TECHNIQUE_OPTIONS: { value: VerseTechnique; label: string }[] = [
  { value: 'multi', label: 'Multi' },
  { value: 'internal-rhyme', label: 'Internal rhyme' },
  { value: 'anagram', label: 'Anagram' },
  { value: 'palindrome', label: 'Palindrome' },
  { value: 'wordplay', label: 'Wordplay' },
  { value: 'double-entendre', label: 'Double entendre' },
  { value: 'scheme', label: 'Scheme' },
  { value: 'alliteration', label: 'Alliteration' },
  { value: 'punchline', label: 'Punchline' },
];

export function mapApiVerseGroups(
  verseGroups:
    | Array<{
        id: string;
        roundNumber: number;
        speaker: string;
        startLineId: number;
        endLineId: number;
        label?: string | null;
        explanation?: string | null;
        techniques?: string[] | null;
      }>
    | null
    | undefined,
): EditableVerseGroup[] {
  return (verseGroups ?? []).map((group) => ({
    id: group.id,
    roundNumber: group.roundNumber,
    speaker: group.speaker,
    startLineId: group.startLineId,
    endLineId: group.endLineId,
    label: group.label ?? '',
    explanation: group.explanation ?? '',
    techniques: (group.techniques ?? []).filter(Boolean) as VerseTechnique[],
  }));
}

export function toVerseGroupInput(groups: EditableVerseGroup[]) {
  return groups.map((group) => ({
    id: group.id.trim(),
    roundNumber: group.roundNumber,
    speaker: group.speaker.trim(),
    startLineId: group.startLineId,
    endLineId: group.endLineId,
    label: group.label.trim() || null,
    explanation: group.explanation.trim() || null,
    techniques: group.techniques,
  }));
}

export function createVerseGroupId(): string {
  return crypto.randomUUID();
}

export function getVerseGroupLineRange(
  lines: EditableVerseLine[],
  group: EditableVerseGroup,
): { startIndex: number; endIndex: number } | null {
  const startIndex = lines.findIndex((line) => line.id === group.startLineId);
  const endIndex = lines.findIndex((line) => line.id === group.endLineId);

  if (startIndex === -1 || endIndex === -1) {
    return null;
  }

  return {
    startIndex: Math.min(startIndex, endIndex),
    endIndex: Math.max(startIndex, endIndex),
  };
}

export function getLineIdsForVerseGroup(
  lines: EditableVerseLine[],
  group: EditableVerseGroup,
): number[] {
  const range = getVerseGroupLineRange(lines, group);
  if (!range) {
    return [];
  }

  return lines
    .slice(range.startIndex, range.endIndex + 1)
    .map((line) => line.id);
}

export function remapVerseGroupLineIds(
  groups: EditableVerseGroup[],
  idMap: Map<number, number>,
): EditableVerseGroup[] {
  return groups.map((group) => ({
    ...group,
    startLineId: idMap.get(group.startLineId) ?? group.startLineId,
    endLineId: idMap.get(group.endLineId) ?? group.endLineId,
  }));
}

export function isLineInVerseGroup(
  lineIndex: number,
  lines: EditableVerseLine[],
  group: EditableVerseGroup,
): boolean {
  const range = getVerseGroupLineRange(lines, group);
  if (!range) {
    return false;
  }

  return lineIndex >= range.startIndex && lineIndex <= range.endIndex;
}

export function getGroupsForLine(
  lineId: number,
  groups: EditableVerseGroup[],
): Array<{ group: EditableVerseGroup; displayIndex: number }> {
  return groups
    .map((group, index) => ({ group, displayIndex: index + 1 }))
    .filter(
      ({ group }) => lineId >= group.startLineId && lineId <= group.endLineId,
    );
}

export function createEmptyVerseGroup(
  speaker = '',
  roundNumber = 1,
): EditableVerseGroup {
  return {
    id: createVerseGroupId(),
    roundNumber,
    speaker,
    startLineId: 0,
    endLineId: 0,
    label: '',
    explanation: '',
    techniques: [],
  };
}
