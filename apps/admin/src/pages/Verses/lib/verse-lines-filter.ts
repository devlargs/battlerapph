import type { EditableVerseLine } from './verse-lines';

export type VerseLinesFilter = {
  search: string;
  round: string;
  speaker: string;
};

export function getSearchMatchingLineIds(
  lines: EditableVerseLine[],
  search: string,
): number[] {
  if (!search.trim()) {
    return [];
  }

  return filterVerseLines(lines, { search, round: '', speaker: '' }).map((line) => line.id);
}

export function filterVerseLines(
  lines: EditableVerseLine[],
  filter: VerseLinesFilter,
): EditableVerseLine[] {
  const search = filter.search.trim().toLowerCase();
  const round = filter.round.trim();
  const speaker = filter.speaker.trim();

  if (!search && !round && !speaker) {
    return lines;
  }

  return lines.filter((line) => {
    if (round && String(line.roundNumber ?? '') !== round) {
      return false;
    }
    if (speaker && line.speaker !== speaker) {
      return false;
    }
    if (search) {
      const haystack = `${line.speaker} ${line.text} ${line.id}`.toLowerCase();
      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });
}

export function getUniqueRounds(lines: EditableVerseLine[]): string[] {
  const rounds = new Set<string>();
  for (const line of lines) {
    if (line.roundNumber != null) {
      rounds.add(String(line.roundNumber));
    }
  }
  return [...rounds].sort((a, b) => Number(a) - Number(b));
}

export function getUniqueSpeakers(
  lines: EditableVerseLine[],
  emceeAliases: string[] = [],
): string[] {
  const speakers = new Set(emceeAliases.filter(Boolean));
  for (const line of lines) {
    if (line.speaker) {
      speakers.add(line.speaker);
    }
  }
  return [...speakers].sort((a, b) => a.localeCompare(b));
}
