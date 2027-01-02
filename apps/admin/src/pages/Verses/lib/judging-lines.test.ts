import { JUDGING_ROUND } from '@battlerapph/utils';
import { describe, expect, it } from 'vitest';
import {
  getJudgeComments,
  getJudgingMove,
  isCommentUsed,
  moveLinesToJudging,
  toPlainComment,
} from './judging-lines';

const line = (id: number, speaker: string, text = `line ${id}`, overrides: object = {}) => ({
  id,
  timestamp: id * 2,
  roundNumber: null as number | null,
  speaker,
  text,
  ...overrides,
});
const judging = (id: number, speaker: string, text?: string, overrides: object = {}) =>
  line(id, speaker, text, { roundNumber: JUDGING_ROUND, ...overrides });

describe('moveLinesToJudging', () => {
  it('numbers each move and leaves the other lines alone', () => {
    const start = [line(0, 'Poison13'), ...[1, 2, 3].map((id) => line(id, 'Unassigned'))];
    const first = moveLinesToJudging(start, new Set([1, 2]), ['Poison13']);
    expect(first.speaker).toBe('Judge 1');
    const second = moveLinesToJudging(first.lines, new Set([3]), ['Poison13']);
    expect(second.lines.map((l) => [l.speaker, l.roundNumber])).toEqual([
      ['Poison13', null],
      ['Judge 1', JUDGING_ROUND],
      ['Judge 1', JUDGING_ROUND],
      ['Judge 2', JUDGING_ROUND],
    ]);
    expect(second.lines[0]).toBe(start[0]);
  });

  it('keeps a name all lines share, but not a battler or mixed speakers', () => {
    const speakerOf = (...speakers: string[]) =>
      moveLinesToJudging(
        speakers.map((speaker, id) => line(id, speaker)),
        new Set(speakers.keys()),
        ['Ilan']
      ).speaker;
    expect(speakerOf('Loonie', 'Loonie')).toBe('Loonie');
    expect(speakerOf('Loonie', 'Unassigned')).toBe('Judge 1');
    expect(speakerOf('Ilan', 'Ilan')).toBe('Judge 1');
  });

  it('splits a placeholder when only some of its lines are moved again', () => {
    const lines = [judging(0, 'Judge 1'), judging(1, 'Judge 1')];
    expect(moveLinesToJudging(lines, new Set([1]), []).speaker).toBe('Judge 2');
    expect(moveLinesToJudging(lines, new Set([0, 1]), []).speaker).toBe('Judge 1');
  });
});

describe('getJudgingMove', () => {
  const moveOf = (lines: ReturnType<typeof line>[], ids = lines.map(({ id }) => id)) =>
    getJudgingMove(lines, new Set(ids), ['Ilan']);

  it('moves while a line is outside Judging', () => {
    expect(moveOf([judging(0, 'Loonie'), line(1, 'Loonie')])).toBe('move');
  });

  it('has nothing left to do for one whole judge', () => {
    expect(moveOf([judging(0, 'Loonie'), judging(1, 'Loonie')], [0])).toBe('none');
    expect(moveOf([judging(0, 'Judge 1'), judging(1, 'Judge 1')])).toBe('none');
  });

  it('regroups when the speaker would change', () => {
    expect(moveOf([judging(0, 'Judge 1'), judging(1, 'Judge 1')], [1])).toBe('regroup');
    expect(moveOf([judging(0, 'Loonie'), judging(1, 'Tipsy D')])).toBe('regroup');
    expect(moveOf([judging(0, 'Unassigned')])).toBe('regroup');
    expect(moveOf([judging(0, 'Ilan')])).toBe('regroup');
  });
});

describe('getJudgeComments', () => {
  it('groups by speaker, skipping hidden lines, battlers and other rounds', () => {
    const comments = getJudgeComments(
      [
        line(0, 'Judge 1'),
        judging(1, 'Judge 1', 'Para sa akin,'),
        judging(2, 'Judge 1', '[Music]', { hidden: true }),
        judging(3, 'Ilan', 'Salamat'),
        judging(4, 'Judge 1', 'kay Poison'),
        judging(5, 'Loonie', 'Ilan'),
      ],
      ['Ilan']
    );
    expect(comments).toEqual([
      { name: null, speaker: 'Judge 1', start: 2, end: 8, lines: ['Para sa akin,', 'kay Poison'] },
      { name: 'Loonie', speaker: 'Loonie', start: 10, end: 10, lines: ['Ilan'] },
    ]);
  });

  it('starts a new comment for each run of Unassigned lines', () => {
    const comments = getJudgeComments(
      [
        judging(0, 'Unassigned'),
        judging(1, 'Unassigned'),
        judging(2, 'Judge 1'),
        judging(3, 'Unassigned'),
      ],
      []
    );
    expect(comments.map((comment) => comment.lines.length)).toEqual([2, 1, 1]);
  });
});

describe('isCommentUsed', () => {
  const [comment] = getJudgeComments(
    [
      judging(0, 'Judge 1', 'Round 3 naman, dito na'),
      judging(1, 'Judge 1', 'humiwalay si Poison.'),
      judging(2, 'Judge 1', 'Maganda pa rin'),
    ],
    []
  );

  it('recognises a lightly edited comment and nothing else', () => {
    const used = (content: string) => isCommentUsed(comment!, [{ name: 'Loonie', content }]);
    expect(used('Round 3 naman dito na, humiwalay si Poison. Ganda!')).toBe(true);
    expect(used('Kay Ilan ako.')).toBe(false);
  });

  it('recognises the judge by name', () => {
    expect(isCommentUsed({ ...comment!, name: 'loonie' }, [{ name: 'Loonie', content: 'x' }])).toBe(
      true
    );
  });
});

it('drops tags from an old comment only', () => {
  expect(toPlainComment('<p>Kay <b>Ilan</b></p><p>ako</p>')).toBe('Kay Ilan ako');
  expect(toPlainComment('I <3 this & that')).toBe('I <3 this & that');
});
