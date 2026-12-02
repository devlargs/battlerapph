import type { LyricLine, VerseGroup } from '#/lib/battle-lyrics/types'

export interface LineItem {
  line: LyricLine;
  index: number;
}

export function isNewSpeakerTurn(
  lines: LyricLine[],
  index: number,
): boolean {
  const line = lines[index];
  if (!line) return false;

  return index === 0 || lines[index - 1]?.speaker !== line.speaker;
}

export interface UngroupedBlock {
  kind: "ungrouped";
  items: LineItem[];
}

export interface VerseGroupBlock {
  kind: "verse-group";
  group: VerseGroup;
  items: LineItem[];
}

export type ContentBlock = UngroupedBlock | VerseGroupBlock;

function buildLineIdToGroupMap(
  verseGroups: VerseGroup[] | undefined,
): Map<number, VerseGroup> {
  const map = new Map<number, VerseGroup>();

  for (const group of verseGroups ?? []) {
    for (let lineId = group.startLineId; lineId <= group.endLineId; lineId++) {
      map.set(lineId, group);
    }
  }

  return map;
}

export function getVerseGroupForLineId(
  lineId: number,
  verseGroups: VerseGroup[] | undefined,
): VerseGroup | null {
  const map = buildLineIdToGroupMap(verseGroups);
  return map.get(lineId) ?? null;
}

export function buildContentBlocks(
  lines: LyricLine[],
  verseGroups: VerseGroup[] | undefined,
): ContentBlock[] {
  const groupByLineId = buildLineIdToGroupMap(verseGroups);
  const blocks: ContentBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const group = groupByLineId.get(line.id);

    if (group && line.id === group.startLineId) {
      const items: LineItem[] = [];

      while (index < lines.length) {
        const current = lines[index];
        const currentGroup = groupByLineId.get(current.id);
        if (currentGroup?.id !== group.id) break;

        items.push({ line: current, index });
        index += 1;
      }

      blocks.push({ kind: "verse-group", group, items });
      continue;
    }

    const items: LineItem[] = [];

    while (index < lines.length) {
      const current = lines[index];
      const currentGroup = groupByLineId.get(current.id);

      if (currentGroup && current.id === currentGroup.startLineId) break;

      items.push({ line: current, index });
      index += 1;
    }

    if (items.length > 0) {
      blocks.push({ kind: "ungrouped", items });
    }
  }

  return blocks;
}

export function getVerseGroupsForContext(
  verseGroups: VerseGroup[] | undefined,
  roundNumber: number,
  speaker: string,
): VerseGroup[] {
  return (verseGroups ?? [])
    .filter(
      (group) =>
        group.roundNumber === roundNumber && group.speaker === speaker,
    )
    .sort((a, b) => a.startLineId - b.startLineId);
}

export function getVerseGroupsForRound(
  verseGroups: VerseGroup[] | undefined,
  roundNumber: number,
): VerseGroup[] {
  return (verseGroups ?? [])
    .filter((group) => group.roundNumber === roundNumber)
    .sort((a, b) => a.startLineId - b.startLineId);
}
