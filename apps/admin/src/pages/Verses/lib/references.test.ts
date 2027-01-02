import { describe, expect, it } from 'vitest';
import { findSameEmceeReference, type EditableVerseReference } from './references';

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
