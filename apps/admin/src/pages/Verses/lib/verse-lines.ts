export type EditableVerseLine = {
  id: number;
  uid?: string;
  timestamp: number;
  roundNumber: number | null;
  speaker: string;
  text: string;
};

export function sortVerseLines(lines: EditableVerseLine[]): EditableVerseLine[] {
  return [...lines].sort((a, b) => a.id - b.id);
}

/** Renumbers line ids to match display order (0..n-1) and returns an old→new id map. */
export function renumberVerseLinesWithIdMap(lines: EditableVerseLine[]): {
  lines: EditableVerseLine[];
  idMap: Map<number, number>;
} {
  const idMap = new Map<number, number>();
  const renumbered = lines.map((line, index) => {
    idMap.set(line.id, index);
    return { ...line, id: index };
  });

  return { lines: renumbered, idMap };
}

export function parsePastedLineBlocks(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function getNextVerseLineId(lines: EditableVerseLine[]): number {
  if (lines.length === 0) {
    return 0;
  }
  return Math.max(...lines.map((line) => line.id)) + 1;
}

/** Inclusive range on line `id` (not array index). */
export function getLineIdsInRange(
  lines: EditableVerseLine[],
  startId: number,
  endId: number,
): Set<number> {
  const lo = Math.min(startId, endId);
  const hi = Math.max(startId, endId);
  const ids = new Set<number>();

  for (const line of lines) {
    if (line.id >= lo && line.id <= hi) {
      ids.add(line.id);
    }
  }

  return ids;
}

export function applyBulkSpeaker(
  lines: EditableVerseLine[],
  selectedIds: Set<number>,
  speaker: string,
): EditableVerseLine[] {
  const trimmed = speaker.trim();
  if (!trimmed || selectedIds.size === 0) {
    return lines;
  }

  return lines.map((line) =>
    selectedIds.has(line.id) ? { ...line, speaker: trimmed } : line,
  );
}

export function applyBulkRoundNumber(
  lines: EditableVerseLine[],
  selectedIds: Set<number>,
  roundNumber: number | null,
): EditableVerseLine[] {
  if (selectedIds.size === 0) {
    return lines;
  }

  return lines.map((line) =>
    selectedIds.has(line.id) ? { ...line, roundNumber } : line,
  );
}

export function toVerseLineInput(lines: EditableVerseLine[]) {
  return sortVerseLines(lines).map((line) => ({
    id: line.id,
    uid: line.uid?.trim() || undefined,
    timestamp: line.timestamp,
    roundNumber: line.roundNumber,
    speaker: line.speaker.trim(),
    text: line.text.trim(),
  }));
}
