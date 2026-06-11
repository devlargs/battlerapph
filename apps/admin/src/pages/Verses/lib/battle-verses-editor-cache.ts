import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';

import type { EditableVerseReference } from '@/pages/Verses/lib/references';

export type BattleVersesEditorCache = {
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  rhymeTags: EditableLineRhymeTag[];
  references: EditableVerseReference[];
  extraSpeakers: string[];
  removedSpeakers: string[];
  extraRounds: number[];
  removedRounds: number[];
  scrollTop: number;
  selectedLineIds: number[];
  showTimestamps: boolean;
  showSpeakers: boolean;
  showRounds: boolean;
};

const editorCache = new Map<string, BattleVersesEditorCache>();

export function readBattleVersesEditorCache(
  battleId: string,
): BattleVersesEditorCache | undefined {
  return editorCache.get(battleId);
}

export function writeBattleVersesEditorCache(
  battleId: string,
  cache: BattleVersesEditorCache,
): void {
  editorCache.set(battleId, cache);
}

export function patchBattleVersesEditorCache(
  battleId: string,
  patch: Partial<BattleVersesEditorCache>,
): void {
  const current = editorCache.get(battleId);
  if (!current) {
    return;
  }

  editorCache.set(battleId, { ...current, ...patch });
}

export function clearBattleVersesEditorCache(battleId: string): void {
  editorCache.delete(battleId);
}
