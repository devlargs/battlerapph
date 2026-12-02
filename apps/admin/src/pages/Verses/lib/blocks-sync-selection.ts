import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

export type ConsecutiveSelectionResult = {
  consecutive: boolean;
  startIdx: number;
  endIdx: number;
  startLineId: number;
  endLineId: number;
  consecutiveIds: number[];
};

export function checkConsecutiveSelection(
  lines: EditableVerseLine[],
  selectedLineIds: Set<number>,
): ConsecutiveSelectionResult {
  if (selectedLineIds.size < 2) {
    return {
      consecutive: false,
      startIdx: -1,
      endIdx: -1,
      startLineId: -1,
      endLineId: -1,
      consecutiveIds: [],
    };
  }

  const idxs = [...selectedLineIds]
    .map((id) => lines.findIndex((line) => line.id === id))
    .filter((index) => index !== -1)
    .sort((a, b) => a - b);

  if (idxs.length === 0) {
    return {
      consecutive: false,
      startIdx: -1,
      endIdx: -1,
      startLineId: -1,
      endLineId: -1,
      consecutiveIds: [],
    };
  }

  let isConsecutive = true;
  for (let i = 1; i < idxs.length; i++) {
    if (idxs[i] !== idxs[i - 1]! + 1) {
      isConsecutive = false;
      break;
    }
  }

  const startIdx = idxs[0]!;
  const endIdx = idxs[idxs.length - 1]!;
  const startLineId = lines[startIdx]?.id ?? -1;
  const endLineId = lines[endIdx]?.id ?? -1;
  const consecutiveIds = lines.slice(startIdx, endIdx + 1).map((line) => line.id);

  return {
    consecutive: isConsecutive && idxs.length === selectedLineIds.size,
    startIdx,
    endIdx,
    startLineId,
    endLineId,
    consecutiveIds,
  };
}

export function getLineIdsInIndexRange(
  lines: EditableVerseLine[],
  startIdx: number,
  endIdx: number,
): number[] {
  const start = Math.min(startIdx, endIdx);
  const end = Math.max(startIdx, endIdx);
  return lines.slice(start, end + 1).map((line) => line.id);
}

export type CheckboxSelectionResult = {
  selectedLineIds: Set<number>;
  anchorLineId: number;
};

/** Traditional checkbox selection: anchor on normal click, range select on Shift+click. */
export function applyCheckboxSelection(
  lines: EditableVerseLine[],
  selectedLineIds: Set<number>,
  lineId: number,
  shiftKey: boolean,
  anchorLineId: number | null,
): CheckboxSelectionResult {
  const clickedIdx = lines.findIndex((line) => line.id === lineId);
  if (clickedIdx === -1) {
    return { selectedLineIds, anchorLineId: lineId };
  }

  if (shiftKey && anchorLineId !== null) {
    const anchorIdx = lines.findIndex((line) => line.id === anchorLineId);
    if (anchorIdx !== -1) {
      return {
        selectedLineIds: new Set(getLineIdsInIndexRange(lines, anchorIdx, clickedIdx)),
        anchorLineId,
      };
    }
  }

  const next = new Set(selectedLineIds);
  if (next.has(lineId)) {
    next.delete(lineId);
  } else {
    next.add(lineId);
  }

  return {
    selectedLineIds: next,
    anchorLineId: lineId,
  };
}
