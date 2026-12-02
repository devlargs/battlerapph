import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';

export type SpeakerUsage = {
  lineCount: number;
  groupCount: number;
};

export function normalizeSpeakerName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getSpeakerUsage(
  speaker: string,
  lines: EditableVerseLine[],
  verseGroups: EditableVerseGroup[],
): SpeakerUsage {
  let lineCount = 0;
  let groupCount = 0;

  for (const line of lines) {
    if (line.speaker === speaker) {
      lineCount += 1;
    }
  }

  for (const group of verseGroups) {
    if (group.speaker === speaker) {
      groupCount += 1;
    }
  }

  return { lineCount, groupCount };
}

export function isSpeakerInUse(usage: SpeakerUsage): boolean {
  return usage.lineCount > 0 || usage.groupCount > 0;
}

export function buildSpeakerPool(
  emceeAliases: string[],
  extraSpeakers: string[],
  removedSpeakers: string[],
  lines: EditableVerseLine[],
  verseGroups: EditableVerseGroup[],
): string[] {
  const removed = new Set(removedSpeakers);
  const speakers = new Set<string>();

  for (const alias of emceeAliases) {
    if (alias && !removed.has(alias)) {
      speakers.add(alias);
    }
  }

  for (const speaker of extraSpeakers) {
    if (speaker) {
      speakers.add(speaker);
    }
  }

  for (const line of lines) {
    if (line.speaker) {
      speakers.add(line.speaker);
    }
  }

  for (const group of verseGroups) {
    if (group.speaker) {
      speakers.add(group.speaker);
    }
  }

  return [...speakers].sort((a, b) => a.localeCompare(b));
}

export function toSpeakerOptions(speakers: string[]) {
  return speakers.map((value) => ({ value, label: value }));
}

export function addSpeakerToRegistry(
  name: string,
  pool: string[],
  extraSpeakers: string[],
  removedSpeakers: string[],
): { extraSpeakers: string[]; removedSpeakers: string[] } | null {
  const normalized = normalizeSpeakerName(name);
  if (!normalized) {
    return null;
  }

  if (pool.some((speaker) => speaker.toLowerCase() === normalized.toLowerCase())) {
    return null;
  }

  return {
    extraSpeakers: [...extraSpeakers, normalized],
    removedSpeakers: removedSpeakers.filter(
      (speaker) => speaker.toLowerCase() !== normalized.toLowerCase(),
    ),
  };
}

export function removeSpeakerFromRegistry(
  speaker: string,
  emceeAliases: string[],
  extraSpeakers: string[],
  removedSpeakers: string[],
  usage: SpeakerUsage,
): { extraSpeakers: string[]; removedSpeakers: string[] } | null {
  if (isSpeakerInUse(usage)) {
    return null;
  }

  const isEmcee = emceeAliases.includes(speaker);
  const nextExtra = extraSpeakers.filter((name) => name !== speaker);
  const nextRemoved = isEmcee
    ? [...removedSpeakers.filter((name) => name !== speaker), speaker]
    : removedSpeakers;

  return {
    extraSpeakers: nextExtra,
    removedSpeakers: nextRemoved,
  };
}
