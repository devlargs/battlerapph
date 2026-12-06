import { afterEach, describe, expect, it } from 'vitest';
import {
  clearBattleVersesEditorCache,
  readBattleVersesEditorCache,
  takeBattleVersesEditorCache,
  writeBattleVersesEditorCache,
  type BattleVersesEditorCache,
} from '@/pages/Verses/lib/battle-verses-editor-cache';

const entry = (revision: number): BattleVersesEditorCache => ({
  revision,
  lines: [{ id: 1, timestamp: 0, roundNumber: 1, speaker: 'Loonie', text: 'Unsaved edit' }],
  verseGroups: [],
  rhymeTags: [],
  references: [],
  extraSpeakers: [],
  removedSpeakers: [],
  extraRounds: [],
  removedRounds: [],
  scrollTop: 120,
  selectedLineIds: [],
  showTimestamps: true,
  showSpeakers: true,
  showRounds: true,
});

describe('takeBattleVersesEditorCache', () => {
  afterEach(() => clearBattleVersesEditorCache('btl_1'));

  it('loads the server copy when nothing was edited', () => {
    expect(takeBattleVersesEditorCache('btl_1', 3)).toBeUndefined();
  });

  it('restores unsaved edits based on the current server revision', () => {
    writeBattleVersesEditorCache('btl_1', entry(3));
    expect(takeBattleVersesEditorCache('btl_1', 3)?.lines[0]?.text).toBe('Unsaved edit');
    expect(readBattleVersesEditorCache('btl_1')).toBeDefined();
  });

  it('drops unsaved edits once the verses were saved elsewhere', () => {
    writeBattleVersesEditorCache('btl_1', entry(3));
    expect(takeBattleVersesEditorCache('btl_1', 4)).toBeUndefined();
    expect(readBattleVersesEditorCache('btl_1')).toBeUndefined();
  });
});
