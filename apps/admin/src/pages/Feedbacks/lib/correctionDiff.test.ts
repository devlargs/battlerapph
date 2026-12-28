import type { LineCorrectionsReviewData } from '@/api/feedbacks';
import { applyLabel, buildReview, diffWords } from './correctionDiff';

const changed = (parts: { text: string; changed: boolean }[]) =>
  parts.filter((part) => part.changed).map((part) => part.text.trim());

describe('diffWords', () => {
  it('marks only an inserted word, not the words after it', () => {
    const { before, after } = diffWords('ikaw ang hari dito', 'ikaw ang tunay hari dito');
    expect(changed(before)).toEqual([]);
    expect(changed(after)).toEqual(['tunay']);
  });

  it('marks neighbouring changed words as one change', () => {
    const { before, after } = diffWords('sa mga lumang tao', 'sa isang bagong tao');
    expect(changed(before)).toEqual(['mga lumang']);
    expect(changed(after)).toEqual(['isang bagong']);
  });

  it('keeps both texts complete', () => {
    const { before, after } = diffWords(' a  b c', 'b  d c ');
    expect(before.map((part) => part.text).join('')).toBe(' a  b c');
    expect(after.map((part) => part.text).join('')).toBe('b  d c ');
  });
});

const review = (overrides: Partial<LineCorrectionsReviewData> = {}): LineCorrectionsReviewData => ({
  battle: { id: 'btl_1', name: 'A vs B' },
  lines: Array.from({ length: 60 }, (_, index) => ({
    id: index + 1,
    uid: `u${index + 1}`,
    timestamp: index,
    roundNumber: 1,
    speaker: 'A',
    text: `line ${index + 1}`,
  })),
  taggedLineIds: [3],
  annotations: [{ lineUid: 'u40', lineId: 40, count: 2 }],
  items: [],
  ...overrides,
});
const item = (line: number, original = `line ${line}`, status = 'pending' as const) => ({
  id: `fdb_${line}`,
  status,
  content: JSON.stringify({ lineId: line, lineUid: `u${line}`, original, suggested: 'fixed' }),
  createdAt: '',
});

describe('buildReview', () => {
  it('puts corrections in transcript order with the lines between them collapsed', () => {
    const sections = buildReview(review({ items: [item(40), item(3)] }));
    expect(
      sections.map((section) =>
        section.type === 'gap' ? section.lines.length : `line ${section.change.number}`
      )
    ).toEqual([2, 'line 3', 36, 'line 40', 20]);
    const changes = sections.flatMap((section) =>
      section.type === 'change' ? [section.change] : []
    );
    expect(changes[0]).toMatchObject({ canApprove: true, hasRhymeTags: true, annotationCount: 0 });
    expect(changes[1]).toMatchObject({ canApprove: true, hasRhymeTags: false, annotationCount: 2 });
  });

  it('does not offer to approve a line that changed, is gone or is malformed', () => {
    const sections = buildReview(
      review({ items: [item(3, 'older text'), item(99), { ...item(5), content: 'hello' }] })
    );
    const changes = sections.flatMap((section) =>
      section.type === 'change' ? [section.change] : []
    );
    expect(changes.map(({ canApprove, number }) => [canApprove, number])).toEqual([
      [false, 3],
      [false, null],
      [false, null],
    ]);
  });
});

describe('applyLabel', () => {
  it('says what will happen', () => {
    expect(applyLabel(7, 0)).toBe('Approve 7 lines');
    expect(applyLabel(0, 1)).toBe('Reject 1 line');
    expect(applyLabel(5, 1)).toBe('Approve 5, reject 1');
    expect(applyLabel(0, 0)).toBe('Nothing to apply');
  });
});
