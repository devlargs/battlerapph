import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

export type EditableVerseGroup = {
  id: string;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  startLineUid?: string;
  endLineUid?: string;
  label: string;
  explanation: string;
  techniques: string[];
};

export function mapApiVerseGroups(
  verseGroups:
    | Array<{
        id: string;
        roundNumber: number;
        speaker: string;
        startLineId: number;
        endLineId: number;
        startLineUid?: string | null;
        endLineUid?: string | null;
        label?: string | null;
        explanation?: string | null;
        techniques?: string[] | null;
      }>
    | null
    | undefined
): EditableVerseGroup[] {
  return (verseGroups ?? []).map((group) => ({
    id: group.id,
    roundNumber: group.roundNumber,
    speaker: group.speaker,
    startLineId: group.startLineId,
    endLineId: group.endLineId,
    startLineUid: group.startLineUid ?? undefined,
    endLineUid: group.endLineUid ?? undefined,
    label: group.label ?? '',
    explanation: group.explanation ?? '',
    techniques: (group.techniques ?? []).filter(Boolean),
  }));
}

export function toVerseGroupInput(groups: EditableVerseGroup[], lines?: EditableVerseLine[]) {
  const lineUidById = new Map((lines ?? []).map((line) => [line.id, line.uid?.trim()] as const));

  return groups.map((group) => ({
    id: group.id.trim(),
    roundNumber: group.roundNumber,
    speaker: group.speaker.trim(),
    startLineId: group.startLineId,
    endLineId: group.endLineId,
    startLineUid: (lineUidById.get(group.startLineId) ?? group.startLineUid?.trim()) || undefined,
    endLineUid: (lineUidById.get(group.endLineId) ?? group.endLineUid?.trim()) || undefined,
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
  group: EditableVerseGroup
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
  group: EditableVerseGroup
): number[] {
  const range = getVerseGroupLineRange(lines, group);
  if (!range) {
    return [];
  }

  return lines.slice(range.startIndex, range.endIndex + 1).map((line) => line.id);
}

export function remapVerseGroupLineIds(
  groups: EditableVerseGroup[],
  idMap: Map<number, number>
): EditableVerseGroup[] {
  return groups.map((group) => ({
    ...group,
    startLineId: idMap.get(group.startLineId) ?? group.startLineId,
    endLineId: idMap.get(group.endLineId) ?? group.endLineId,
  }));
}

/** Shrinks groups to the lines they keep, and drops those that keep none. */
export function removeLinesFromVerseGroups(
  groups: EditableVerseGroup[],
  lines: EditableVerseLine[],
  removedLineIds: ReadonlySet<number>
): EditableVerseGroup[] {
  return groups.flatMap((group) => {
    if (!removedLineIds.has(group.startLineId) && !removedLineIds.has(group.endLineId)) {
      return [group];
    }
    const keptIds = lines
      .map(({ id }) => id)
      .filter((id) => id >= group.startLineId && id <= group.endLineId && !removedLineIds.has(id));
    return keptIds.length === 0
      ? []
      : [{ ...group, startLineId: Math.min(...keptIds), endLineId: Math.max(...keptIds) }];
  });
}

export function getGroupsForLine(
  lineId: number,
  groups: EditableVerseGroup[]
): Array<{ group: EditableVerseGroup; displayIndex: number }> {
  return groups
    .map((group, index) => ({ group, displayIndex: index + 1 }))
    .filter(({ group }) => lineId >= group.startLineId && lineId <= group.endLineId);
}

export function createEmptyVerseGroup(speaker = '', roundNumber = 1): EditableVerseGroup {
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
