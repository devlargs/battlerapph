import { isRoundMarker, type SpeakerMeta } from '#/lib/battle-lyrics/lyrics-structure'
import type { ContentBlock } from '#/lib/battle-lyrics/verse-groups'
import type { LyricLine } from '#/lib/battle-lyrics/types'

export type McFilter = "all" | number;

export function getLineMcIndex(
  line: LyricLine,
  speakerMetaMap: Map<string, SpeakerMeta>,
): number | undefined {
  return speakerMetaMap.get(line.speaker)?.mcIndex;
}

export function isLineVisibleForMcFilter(
  line: LyricLine,
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): boolean {
  if (mcFilter === "all") return true;
  if (isRoundMarker(line.text)) return true;

  return getLineMcIndex(line, speakerMetaMap) === mcFilter;
}

/** True when playback should jump away from this line (other MC, host, round marker). */
export function shouldSkipLineForMcFilter(
  line: LyricLine,
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): boolean {
  if (mcFilter === "all") return false;
  if (isRoundMarker(line.text)) return true;

  const mcIndex = getLineMcIndex(line, speakerMetaMap);
  if (mcIndex === undefined) return true;

  return mcIndex !== mcFilter;
}

export function findNextMcLineIndex(
  lines: LyricLine[],
  afterIndex: number,
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): number | null {
  if (mcFilter === "all") return null;

  for (let i = afterIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    if (isRoundMarker(line.text)) continue;
    if (getLineMcIndex(line, speakerMetaMap) === mcFilter) return i;
  }

  return null;
}

export function findPreviousMcLineIndex(
  lines: LyricLine[],
  beforeIndex: number,
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): number | null {
  if (mcFilter === "all") return null;

  for (let i = beforeIndex - 1; i >= 0; i--) {
    const line = lines[i];
    if (isRoundMarker(line.text)) continue;
    if (getLineMcIndex(line, speakerMetaMap) === mcFilter) return i;
  }

  return null;
}

export function findNearestMcLineIndex(
  lines: LyricLine[],
  pivotIndex: number,
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): number | null {
  return (
    findNextMcLineIndex(lines, pivotIndex, mcFilter, speakerMetaMap) ??
    findPreviousMcLineIndex(lines, pivotIndex, mcFilter, speakerMetaMap)
  );
}

export function getEffectiveActiveIndex(
  lines: LyricLine[],
  activeIndex: number,
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): number | null {
  if (mcFilter === "all") return activeIndex;

  const line = lines[activeIndex];
  if (
    line &&
    isLineVisibleForMcFilter(line, mcFilter, speakerMetaMap)
  ) {
    return activeIndex;
  }

  for (let i = activeIndex; i >= 0; i--) {
    if (isLineVisibleForMcFilter(lines[i], mcFilter, speakerMetaMap)) {
      return i;
    }
  }

  return null;
}

export function filterContentBlocks(
  blocks: ContentBlock[],
  mcFilter: McFilter,
  speakerMetaMap: Map<string, SpeakerMeta>,
): ContentBlock[] {
  if (mcFilter === "all") return blocks;

  return blocks
    .map((block) => {
      const items = block.items.filter((item) =>
        isLineVisibleForMcFilter(item.line, mcFilter, speakerMetaMap),
      );
      if (items.length === 0) return null;

      if (block.kind === "ungrouped") {
        return { kind: "ungrouped" as const, items };
      }

      return { kind: "verse-group" as const, group: block.group, items };
    })
    .filter((block): block is ContentBlock => block !== null);
}
