import { describe, expect, it } from 'vitest';
import {
  addSpeakerToRegistry,
  buildSpeakerPool,
  getSpeakerUsage,
  isSpeakerInUse,
  removeSpeakerFromRegistry,
} from './verse-speakers';

const lines = [
  { id: 0, timestamp: 0, roundNumber: 1, speaker: 'Towpher', text: 'one' },
  { id: 1, timestamp: 1, roundNumber: 1, speaker: 'Damsa', text: 'two' },
];

const groups = [
  {
    id: 'g1',
    roundNumber: 1,
    speaker: 'Towpher',
    startLineId: 0,
    endLineId: 0,
    label: '',
    explanation: '',
    techniques: [],
  },
];

describe('verse-speakers', () => {
  it('builds speaker pool from emcees, extras, lines, and groups', () => {
    expect(
      buildSpeakerPool(['Damsa', 'Towpher'], ['Host'], [], lines, groups),
    ).toEqual(['Damsa', 'Host', 'Towpher']);
  });

  it('keeps assigned speakers even when removed from emcee pool', () => {
    expect(
      buildSpeakerPool(['Damsa', 'Towpher'], [], ['Towpher'], lines, groups),
    ).toEqual(['Damsa', 'Towpher']);
  });

  it('tracks speaker usage across lines and groups', () => {
    expect(getSpeakerUsage('Towpher', lines, groups)).toEqual({
      lineCount: 1,
      groupCount: 1,
    });
    expect(isSpeakerInUse(getSpeakerUsage('Host', lines, groups))).toBe(false);
  });

  it('adds unique speakers to the registry', () => {
    const result = addSpeakerToRegistry('Host', ['Damsa'], [], ['Host']);
    expect(result).toEqual({
      extraSpeakers: ['Host'],
      removedSpeakers: [],
    });
  });

  it('blocks removing speakers assigned to lines or groups', () => {
    const usage = getSpeakerUsage('Towpher', lines, groups);
    expect(
      removeSpeakerFromRegistry('Towpher', ['Towpher'], [], [], usage),
    ).toBeNull();
  });

  it('removes unused extra speakers and hides unused emcees', () => {
    const usage = getSpeakerUsage('Host', lines, groups);
    expect(
      removeSpeakerFromRegistry('Host', ['Damsa'], ['Host'], [], usage),
    ).toEqual({
      extraSpeakers: [],
      removedSpeakers: [],
    });

    expect(
      removeSpeakerFromRegistry('Damsa', ['Damsa', 'Towpher'], [], [], {
        lineCount: 0,
        groupCount: 0,
      }),
    ).toEqual({
      extraSpeakers: [],
      removedSpeakers: ['Damsa'],
    });
  });
});
