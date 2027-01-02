import { generateLineUid } from '@/api/verse-normalization';

export type EditableVerseLine = {
  id: number;
  uid?: string;
  timestamp: number;
  roundNumber: number | null;
  speaker: string;
  text: string;
  /** Kept in the editor but not shown on the site. */
  hidden?: boolean;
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

/**
 * Gives every line without a permanent id one. The save would otherwise take it
 * from whichever line had that number before, which is wrong after an insert.
 */
export function withLineUids(lines: EditableVerseLine[]): EditableVerseLine[] {
  return lines.every((line) => line.uid)
    ? lines
    : lines.map((line) => (line.uid ? line : { ...line, uid: generateLineUid() }));
}

export function parsePastedLineBlocks(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function toVerseLineInput(lines: EditableVerseLine[]) {
  return sortVerseLines(lines).map((line) => ({
    id: line.id,
    uid: line.uid?.trim() || undefined,
    timestamp: line.timestamp,
    roundNumber: line.roundNumber,
    speaker: line.speaker.trim(),
    text: line.text.trim(),
    ...(line.hidden ? { hidden: true } : {}),
  }));
}

export function countHiddenLines(lines: EditableVerseLine[]): number {
  return lines.filter((line) => line.hidden).length;
}

/** Hides or shows the given lines; the other lines keep their identity. */
export function setLinesHidden(
  lines: EditableVerseLine[],
  lineIds: ReadonlySet<number>,
  hidden: boolean
): EditableVerseLine[] {
  return lines.map((line) =>
    lineIds.has(line.id) && Boolean(line.hidden) !== hidden ? { ...line, hidden } : line
  );
}

/**
 * Adds lines by their time: each goes after the last existing line that is not
 * later than it, by the second as the editor shows it, so a range that starts
 * at a line's time follows that line. The existing lines keep their order and identity. `added` is
 * in time order.
 */
export function insertLinesByTime(
  lines: EditableVerseLine[],
  added: EditableVerseLine[]
): EditableVerseLine[] {
  const result: EditableVerseLine[] = [];
  let next = 0;
  for (const line of added) {
    const after = lines.findLastIndex(
      (existing) => Math.floor(existing.timestamp) <= line.timestamp
    );
    while (next <= after) {
      result.push(lines[next]);
      next += 1;
    }
    result.push(line);
  }
  return [...result, ...lines.slice(next)];
}

/** Seconds of the video. No end means the end of the video. */
type TimeRange = { start: number; end: number | null };

export function getLinesInRange(
  lines: EditableVerseLine[],
  { start, end }: TimeRange
): EditableVerseLine[] {
  return lines.filter(({ timestamp }) => timestamp >= start && (end === null || timestamp < end));
}

/** Puts `added`, in time order, in place of every line of the range. */
export function replaceLinesInRange(
  lines: EditableVerseLine[],
  added: EditableVerseLine[],
  range: TimeRange
): { lines: EditableVerseLine[]; removedLineIds: Set<number> } {
  const removedLineIds = new Set(getLinesInRange(lines, range).map(({ id }) => id));
  const kept = lines.filter(({ id }) => !removedLineIds.has(id));
  return { lines: insertLinesByTime(kept, added), removedLineIds };
}
