import { describe, expect, it } from 'vitest';
import { getSpeakerColors, SPEAKER_COLORS } from '@/pages/Verses/lib/speaker-colors';

const linesBy = (...speakers: string[]) =>
  speakers.map((speaker, id) => ({ id, timestamp: id, roundNumber: 1, speaker, text: 'Bara' }));

describe('getSpeakerColors', () => {
  it('gives the emcees the first colours, then others as they appear', () => {
    const colors = getSpeakerColors(
      ['Poison13', 'Keelan'],
      linesBy('Anygma', 'Keelan', 'Poison13 ', 'Anygma', '')
    );
    expect([...colors]).toEqual([
      ['Poison13', SPEAKER_COLORS[0]],
      ['Keelan', SPEAKER_COLORS[1]],
      ['Anygma', SPEAKER_COLORS[2]],
    ]);
  });

  it('repeats the colours when there are more speakers', () => {
    const names = SPEAKER_COLORS.map((_, index) => `Judge ${index + 1}`);
    expect(getSpeakerColors(names, linesBy('Host')).get('Host')).toBe(SPEAKER_COLORS[0]);
  });
});
