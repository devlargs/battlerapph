import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';

export const DEFAULT_BATTLE_ROUNDS = [1, 2, 3, 4, 5] as const;

export type RoundUsage = {
  lineCount: number;
  groupCount: number;
};

export function normalizeRoundNumber(value: number | string): number | null {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return null;
  }

  return Math.trunc(parsed);
}

export function getRoundUsage(
  roundNumber: number,
  lines: EditableVerseLine[],
  verseGroups: EditableVerseGroup[],
): RoundUsage {
  let lineCount = 0;
  let groupCount = 0;

  for (const line of lines) {
    if (line.roundNumber === roundNumber) {
      lineCount += 1;
    }
  }

  for (const group of verseGroups) {
    if (group.roundNumber === roundNumber) {
      groupCount += 1;
    }
  }

  return { lineCount, groupCount };
}

export function isRoundInUse(usage: RoundUsage): boolean {
  return usage.lineCount > 0 || usage.groupCount > 0;
}

export function buildRoundPool(
  defaultRounds: readonly number[],
  extraRounds: number[],
  removedRounds: number[],
  lines: EditableVerseLine[],
  verseGroups: EditableVerseGroup[],
): number[] {
  const removed = new Set(removedRounds);
  const rounds = new Set<number>();

  for (const round of defaultRounds) {
    if (!removed.has(round)) {
      rounds.add(round);
    }
  }

  for (const round of extraRounds) {
    rounds.add(round);
  }

  for (const line of lines) {
    if (line.roundNumber != null) {
      rounds.add(line.roundNumber);
    }
  }

  for (const group of verseGroups) {
    rounds.add(group.roundNumber);
  }

  return [...rounds].sort((a, b) => a - b);
}

export function toRoundOptions(rounds: number[]) {
  return rounds.map((round) => ({
    value: String(round),
    label: `R${round}`,
  }));
}

export function addRoundToRegistry(
  value: number | string,
  pool: number[],
  extraRounds: number[],
  removedRounds: number[],
): { extraRounds: number[]; removedRounds: number[] } | null {
  const normalized = normalizeRoundNumber(value);
  if (normalized === null) {
    return null;
  }

  if (pool.includes(normalized)) {
    return null;
  }

  return {
    extraRounds: [...extraRounds, normalized],
    removedRounds: removedRounds.filter((round) => round !== normalized),
  };
}

export function removeRoundFromRegistry(
  roundNumber: number,
  defaultRounds: readonly number[],
  extraRounds: number[],
  removedRounds: number[],
  usage: RoundUsage,
): { extraRounds: number[]; removedRounds: number[] } | null {
  if (isRoundInUse(usage)) {
    return null;
  }

  const isDefault = (defaultRounds as readonly number[]).includes(roundNumber);
  const nextExtra = extraRounds.filter((round) => round !== roundNumber);
  const nextRemoved = isDefault
    ? [...removedRounds.filter((round) => round !== roundNumber), roundNumber]
    : removedRounds;

  return {
    extraRounds: nextExtra,
    removedRounds: nextRemoved,
  };
}
