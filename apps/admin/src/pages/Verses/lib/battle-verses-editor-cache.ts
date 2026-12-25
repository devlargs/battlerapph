import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { CollapsedRuns } from '@/pages/Verses/lib/speaker-runs';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/**
 * Unsaved editor state per battle, kept in memory until reload so leaving the
 * page does not lose edits. Written only after the first real edit.
 */
export type BattleVersesEditorCache = {
  /** The battle's `versesRevision` the edits started from. */
  revision: number;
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
  collapsedRuns?: CollapsedRuns;
};

const editorCache = new Map<string, BattleVersesEditorCache>();

export function readBattleVersesEditorCache(battleId: string): BattleVersesEditorCache | undefined {
  return editorCache.get(battleId);
}

export function writeBattleVersesEditorCache(
  battleId: string,
  cache: BattleVersesEditorCache
): void {
  editorCache.set(battleId, cache);
}

export function patchBattleVersesEditorCache(
  battleId: string,
  patch: Partial<BattleVersesEditorCache>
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

/**
 * The unsaved edits to restore for a battle, or undefined to load the server
 * copy. Edits based on an older revision than the server's are dropped:
 * restoring them would show stale verses and their save would be rejected.
 */
export function takeBattleVersesEditorCache(
  battleId: string,
  serverRevision: number
): BattleVersesEditorCache | undefined {
  const cached = editorCache.get(battleId);
  if (cached && cached.revision !== serverRevision) {
    editorCache.delete(battleId);
    return undefined;
  }
  return cached;
}
