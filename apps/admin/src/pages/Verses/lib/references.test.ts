import { describe, expect, it } from 'vitest';
import {
  findSameEmceeReference,
  formatReferenceSummary,
  getMissingTargets,
  isReferenceComplete,
  type EditableVerseReference,
} from './references';

const reference = (patch: Partial<EditableVerseReference>): EditableVerseReference => ({
  id: 'new',
  scope: 'highlight',
  kind: 'highlight-emcee',
  ...patch,
});

describe('findSameEmceeReference', () => {
  const loonie = reference({ id: 'a', lineId: 1, targetEmceeId: 'emc_loonie' });

  it('finds another reference to the same emcee', () => {
    expect(findSameEmceeReference([loonie], reference({ targetEmceeId: 'emc_loonie' }))).toBe(
      loonie
    );
  });

  it('ignores itself, other emcees, no emcee and other kinds', () => {
    expect(findSameEmceeReference([loonie], loonie)).toBeUndefined();
    expect(
      findSameEmceeReference([loonie], reference({ targetEmceeId: 'emc_abra' }))
    ).toBeUndefined();
    expect(findSameEmceeReference([reference({ id: 'b' })], reference({}))).toBeUndefined();
    expect(
      findSameEmceeReference([loonie], reference({ kind: 'external', targetEmceeId: 'emc_loonie' }))
    ).toBeUndefined();
  });
});

describe('unfinished references', () => {
  const missing = (patch: Partial<EditableVerseReference>) =>
    getMissingTargets(reference(patch)).map(({ label }) => label);

  it('lists what is still to be filled in for the kind', () => {
    expect(missing({ kind: 'line-reference' })).toEqual(['target battle', 'target line']);
    expect(missing({ kind: 'line-parody', targetBattleId: 'btl' })).toEqual(['target line']);
    expect(missing({ kind: 'highlight-emcee', targetEmceeId: ' ' })).toEqual(['emcee']);
    expect(missing({ kind: 'external', externalLabel: 'Song' })).toEqual(['URL']);
  });

  it('counts line 0 as a target line', () => {
    const toFirstLine = reference({
      kind: 'line-reference',
      targetBattleId: 'btl',
      targetLineId: 0,
    });
    expect(isReferenceComplete(toFirstLine)).toBe(true);
    expect(formatReferenceSummary(toFirstLine)).toBe('Line 0');
  });

  it('says what is missing instead of naming a line that was never picked', () => {
    expect(formatReferenceSummary(reference({ kind: 'line-reference' }))).toBe(
      'No target battle or target line'
    );
  });
});
