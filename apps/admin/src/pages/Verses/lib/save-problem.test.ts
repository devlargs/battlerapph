import { describe, expect, it } from 'vitest';
import type { EditableVerseReference } from './references';
import { findLineProblem, findReferenceProblem } from './save-problem';
import type { EditableVerseGroup } from './verse-groups';
import type { EditableVerseLine } from './verse-lines';

const line = (id: number, patch: Partial<EditableVerseLine> = {}): EditableVerseLine => ({
  id,
  timestamp: id,
  roundNumber: 1,
  speaker: 'Loonie',
  text: 'Unang bara',
  ...patch,
});
const lines = [line(10), line(11), line(12)];

describe('findLineProblem', () => {
  it('names the line and what it lacks', () => {
    expect(findLineProblem(lines)).toBeNull();
    expect(findLineProblem([line(10), line(11, { text: ' ' })])).toEqual({
      message: 'Every line needs a speaker and text before saving. Line 2 has no text.',
      place: { lineId: 11, opensReferences: false },
    });
  });
});

describe('findReferenceProblem', () => {
  const toLine: EditableVerseReference = {
    id: 'a',
    scope: 'line',
    kind: 'line-reference',
    lineId: 12,
    targetBattleId: 'btl',
  };
  const toEmcee: EditableVerseReference = {
    id: 'b',
    scope: 'highlight',
    kind: 'highlight-emcee',
    lineId: 11,
    start: 0,
    end: 5,
  };

  it('finds nothing when every reference is filled in', () => {
    expect(findReferenceProblem([{ ...toLine, targetLineId: 0 }], lines, [])).toBeNull();
  });

  it('names the line, what is missing and how many others there are', () => {
    expect(findReferenceProblem([toLine, toEmcee], lines, [])).toEqual({
      message:
        'Line 3: the “References line” reference has no target line. Fill it in or delete it. 1 other reference is also unfinished.',
      place: { lineId: 12, opensReferences: true },
    });
  });

  it('names the highlighted text and its own kind of target', () => {
    expect(findReferenceProblem([toEmcee], lines, [])).toEqual({
      message: 'Line 2, “Unang”: the “Emcee” reference has no emcee. Fill it in or delete it.',
      place: { lineId: 11, opensReferences: false },
    });
  });

  it('names the verse group', () => {
    const group = { id: 'g', label: 'Opening' } as EditableVerseGroup;
    expect(
      findReferenceProblem(
        [{ id: 'c', scope: 'verse-group', kind: 'verse-group-parody', verseGroupId: 'g' }],
        lines,
        [group]
      )
    ).toMatchObject({
      message: expect.stringContaining('Verse group “Opening”'),
      place: { verseGroupId: 'g' },
    });
  });
});
