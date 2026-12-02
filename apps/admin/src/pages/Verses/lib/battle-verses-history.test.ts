import { describe, expect, it } from 'vitest';
import { formatBattleVersesHistoryLabel } from './battle-verses-history';

describe('formatBattleVersesHistoryLabel', () => {
  it('returns readable labels', () => {
    expect(formatBattleVersesHistoryLabel('lines.delete')).toBe('Deleted line(s)');
    expect(formatBattleVersesHistoryLabel('ui.toggleVideo')).toBe('Toggled video');
  });

  it('returns null for initial or empty labels', () => {
    expect(formatBattleVersesHistoryLabel('initial')).toBeNull();
    expect(formatBattleVersesHistoryLabel(undefined)).toBeNull();
  });
});
