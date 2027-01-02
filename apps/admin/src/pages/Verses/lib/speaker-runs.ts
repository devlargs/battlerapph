import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/**
 * Collapsed runs as first line id → last line id. Keeping both ends means a run
 * that an edit made longer, shorter or split no longer matches and shows
 * expanded, so a line being worked on never disappears.
 */
export type CollapsedRuns = ReadonlyMap<number, number>;

/** One row of the editor's list: a line, or a whole run of lines when collapsed. */
export type EditorRow = {
  startIndex: number;
  endIndex: number;
  isCollapsed: boolean;
  /** Lines in the run this row starts; 0 when it starts none. */
  runLineCount: number;
};

/** The last index of the consecutive lines by the speaker at `startIndex`. */
function getRunEndIndex(lines: EditableVerseLine[], startIndex: number): number {
  const speaker = lines[startIndex]?.speaker.trim();
  let endIndex = startIndex;
  while (speaker && lines[endIndex + 1]?.speaker.trim() === speaker) {
    endIndex += 1;
  }
  return endIndex;
}

export function buildEditorRows(
  lines: EditableVerseLine[],
  collapsedRuns: CollapsedRuns
): EditorRow[] {
  const rows: EditorRow[] = [];
  let startIndex = 0;

  while (startIndex < lines.length) {
    const endIndex = getRunEndIndex(lines, startIndex);
    const lineCount = endIndex - startIndex + 1;
    const runLineCount = lineCount > 1 ? lineCount : 0;

    if (runLineCount > 0 && collapsedRuns.get(lines[startIndex]!.id) === lines[endIndex]!.id) {
      rows.push({ startIndex, endIndex, isCollapsed: true, runLineCount });
    } else {
      for (let index = startIndex; index <= endIndex; index += 1) {
        rows.push({
          startIndex: index,
          endIndex: index,
          isCollapsed: false,
          runLineCount: index === startIndex ? runLineCount : 0,
        });
      }
    }

    startIndex = endIndex + 1;
  }

  return rows;
}

/** Index of the row showing a line, or -1. */
export function getRowIndexOfLine(rows: EditorRow[], lineIndex: number): number {
  return rows.findIndex((row) => lineIndex >= row.startIndex && lineIndex <= row.endIndex);
}

/** Collapses or expands every run of a list. Runs of other lists stay as they are. */
export function setEveryRunCollapsed(
  collapsedRuns: CollapsedRuns,
  lines: EditableVerseLine[],
  collapsed: boolean
): CollapsedRuns {
  const next = new Map(collapsedRuns);
  for (const { startIndex, runLineCount } of buildEditorRows(lines, new Map())) {
    if (runLineCount === 0) {
      continue;
    }
    const startLineId = lines[startIndex]!.id;
    if (collapsed) {
      next.set(startLineId, lines[startIndex + runLineCount - 1]!.id);
    } else {
      next.delete(startLineId);
    }
  }
  return next;
}

/** Drops the runs that no longer exist, as they were collapsed, in any of the lists. */
export function pruneCollapsedRuns(
  collapsedRuns: CollapsedRuns,
  lists: EditableVerseLine[][]
): CollapsedRuns {
  const existing = lists.flatMap((lines) =>
    buildEditorRows(lines, collapsedRuns)
      .filter((row) => row.isCollapsed)
      .map((row) => [lines[row.startIndex]!.id, lines[row.endIndex]!.id] as const)
  );
  return existing.length === collapsedRuns.size ? collapsedRuns : new Map(existing);
}

export function remapCollapsedRuns(
  collapsedRuns: CollapsedRuns,
  idMap: Map<number, number>
): CollapsedRuns {
  const remapped = new Map<number, number>();
  for (const [startLineId, endLineId] of collapsedRuns) {
    const nextStart = idMap.get(startLineId);
    const nextEnd = idMap.get(endLineId);
    if (nextStart !== undefined && nextEnd !== undefined) {
      remapped.set(nextStart, nextEnd);
    }
  }
  return remapped;
}

/** Adds the rest of every collapsed run that a line range reaches into. */
export function includeCollapsedLines(
  lineIds: Set<number>,
  lines: EditableVerseLine[],
  rows: EditorRow[]
): Set<number> {
  const next = new Set(lineIds);
  for (const row of rows) {
    if (!row.isCollapsed) {
      continue;
    }
    const rowLines = lines.slice(row.startIndex, row.endIndex + 1);
    if (rowLines.some((line) => lineIds.has(line.id))) {
      rowLines.forEach((line) => next.add(line.id));
    }
  }
  return next;
}
