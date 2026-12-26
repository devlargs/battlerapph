import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/** Mantine colours; blue, yellow and red already mean selected, found and delete. */
export const SPEAKER_COLORS = ['teal', 'orange', 'grape', 'lime', 'pink', 'cyan'] as const;

export type SpeakerColor = (typeof SPEAKER_COLORS)[number];

/** Emcees first, then the other speakers as they first appear; repeats when they run out. */
export function getSpeakerColors(
  emceeAliases: string[],
  lines: EditableVerseLine[]
): Map<string, SpeakerColor> {
  const speakers = new Set(
    [...emceeAliases, ...lines.map((line) => line.speaker)].map((name) => name.trim())
  );
  speakers.delete('');
  return new Map(
    [...speakers].map((speaker, index) => [speaker, SPEAKER_COLORS[index % SPEAKER_COLORS.length]!])
  );
}
