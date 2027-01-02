import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

export const BATTLE_VERSES_HISTORY_LIMIT = 200;

export type BattleVersesHistoryLabel =
  | 'lines.add'
  | 'lines.delete'
  | 'lines.update'
  | 'lines.batch'
  | 'lines.paste'
  | 'lines.range'
  | 'lines.hide'
  | 'lines.show'
  | 'verseGroups.add'
  | 'verseGroups.delete'
  | 'verseGroups.update'
  | 'rhymeTags.update'
  | 'rhymeTags.approve'
  | 'references.update'
  | 'speakers.manage'
  | 'rounds.manage'
  | 'ui.toggleTimestamps'
  | 'ui.toggleSpeakers'
  | 'ui.toggleRounds'
  | 'ui.toggleVideo'
  | 'bulk.speaker'
  | 'bulk.round'
  | 'bulk.judging';

export type BattleVersesWorkspaceUiSnapshot = {
  showTimestamps: boolean;
  showSpeakers: boolean;
  showRounds: boolean;
  selectedLineIds: number[];
};

export type BattleVersesHistorySnapshot = {
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  rhymeTags: EditableLineRhymeTag[];
  references: EditableVerseReference[];
  extraSpeakers: string[];
  removedSpeakers: string[];
  extraRounds: number[];
  removedRounds: number[];
  showTimestamps: boolean;
  showSpeakers: boolean;
  showRounds: boolean;
  selectedLineIds: number[];
  isPlayerVisible: boolean;
};

export function cloneBattleVersesHistorySnapshot(
  snapshot: BattleVersesHistorySnapshot
): BattleVersesHistorySnapshot {
  return {
    lines: snapshot.lines.map((line) => ({ ...line })),
    verseGroups: snapshot.verseGroups.map((group) => ({ ...group })),
    rhymeTags: snapshot.rhymeTags.map((tag) => ({
      ...tag,
      syllables: tag.syllables.map((syllable) => ({ ...syllable })),
    })),
    references: snapshot.references.map((reference) => ({ ...reference })),
    extraSpeakers: [...snapshot.extraSpeakers],
    removedSpeakers: [...snapshot.removedSpeakers],
    extraRounds: [...snapshot.extraRounds],
    removedRounds: [...snapshot.removedRounds],
    showTimestamps: snapshot.showTimestamps,
    showSpeakers: snapshot.showSpeakers,
    showRounds: snapshot.showRounds,
    selectedLineIds: [...snapshot.selectedLineIds],
    isPlayerVisible: snapshot.isPlayerVisible,
  };
}

const HISTORY_LABEL_MESSAGES: Record<BattleVersesHistoryLabel, string> = {
  'lines.add': 'Added line',
  'lines.delete': 'Deleted line(s)',
  'lines.update': 'Edited line',
  'lines.batch': 'Updated lines',
  'lines.paste': 'Pasted lines',
  'lines.range': 'Generated verse range',
  'lines.hide': 'Hid line(s)',
  'lines.show': 'Showed line(s)',
  'verseGroups.add': 'Created verse group',
  'verseGroups.delete': 'Deleted verse group',
  'verseGroups.update': 'Updated verse group',
  'rhymeTags.update': 'Updated rhyme tags',
  'rhymeTags.approve': 'Approved multis',
  'references.update': 'Updated references',
  'speakers.manage': 'Updated speakers',
  'rounds.manage': 'Updated rounds',
  'ui.toggleTimestamps': 'Toggled timestamps',
  'ui.toggleSpeakers': 'Toggled speakers',
  'ui.toggleRounds': 'Toggled rounds',
  'ui.toggleVideo': 'Toggled video',
  'bulk.speaker': 'Bulk speaker change',
  'bulk.round': 'Bulk round change',
  'bulk.judging': 'Moved lines to judging',
};

export function formatBattleVersesHistoryLabel(label: string | undefined): string | null {
  if (!label || label === 'initial') {
    return null;
  }

  if (label in HISTORY_LABEL_MESSAGES) {
    return HISTORY_LABEL_MESSAGES[label as BattleVersesHistoryLabel];
  }

  return label;
}
