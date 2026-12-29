import type { Feedback } from '@/api/feedbacks';
import { bulkAcceptRequests, planBulkAccept, runBulkAccept, runBulkReject } from './bulkReview';

const mocks = vi.hoisted(() => ({
  setStatus: vi.fn(),
  reviewLines: vi.fn(),
  accept: vi.fn(),
  showOne: vi.fn(),
  showMany: vi.fn(),
  showLines: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/api/battles', () => ({ battleKeys: { all: ['battles'] } }));
vi.mock('@/api/feedbacks', () => ({
  setPendingFeedbackStatus: mocks.setStatus,
  reviewLineCorrections: mocks.reviewLines,
  showFeedbackStatus: mocks.showOne,
  showFeedbackStatuses: mocks.showMany,
  showLineCorrectionReview: mocks.showLines,
}));
vi.mock('./acceptFeedback', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./acceptFeedback')>()),
  acceptFeedback: mocks.accept,
}));

const line = (id: string, battle: string): Feedback => {
  const content = JSON.stringify({ lineId: 1, lineUid: id, original: 'old', suggested: 'new' });
  return {
    id,
    items: [{ id, content }],
    page: 'verse',
    pageId: battle,
    slug: null,
    content,
    field: null,
    status: 'pending',
    ipAddress: '',
    createdBy: null,
    createdAt: '',
    updatedAt: '',
  };
};
const facts = (id: string): Feedback => ({
  ...line(id, 'btl'),
  page: 'battle',
  field: 'facts',
  content: 'Format: 2v2',
  items: [{ id, content: 'Format: 2v2' }],
});
const avatar = (id: string): Feedback => ({
  ...line(id, 'emc'),
  page: 'emcee',
  field: 'image',
  content: 'https://x.test/a.png',
  items: [{ id, content: 'https://x.test/a.png' }],
});

beforeEach(() => vi.clearAllMocks());

describe('planBulkAccept', () => {
  it('groups notes together, line corrections per battle, and records one by one', () => {
    const plan = planBulkAccept([
      facts('f1'),
      facts('f2'),
      line('l1', 'b1'),
      line('l2', 'b1'),
      line('l3', 'b2'),
      avatar('a1'),
    ]);
    expect(plan.notes.map((r) => r.id)).toEqual(['f1', 'f2']);
    expect([...plan.lines.keys()]).toEqual(['b1', 'b2']);
    expect(plan.records.map((r) => r.id)).toEqual(['a1']);
    expect(bulkAcceptRequests(plan)).toBe(4);
  });
});

describe('runBulkReject', () => {
  it('rejects every item in one request and reports rows no longer pending', async () => {
    mocks.setStatus.mockResolvedValue(['f1', 'l1']);
    const result = await runBulkReject([facts('f1'), line('l1', 'b1'), facts('w1')]);
    expect(mocks.setStatus).toHaveBeenCalledTimes(1);
    expect(mocks.setStatus).toHaveBeenCalledWith(['f1', 'l1', 'w1'], 'rejected');
    expect(result.applied).toEqual(['f1', 'l1']);
    expect(result.refused).toEqual([
      { row: expect.objectContaining({ id: 'w1' }), reason: 'It was no longer pending.' },
    ]);
    expect(mocks.showMany).toHaveBeenCalledWith(['f1', 'l1'], 'rejected');
  });

  it('refuses every row when the request fails', async () => {
    mocks.setStatus.mockRejectedValue(new Error('Network down'));
    const result = await runBulkReject([facts('f1'), facts('f2')]);
    expect(result.applied).toEqual([]);
    expect(result.refused.map((r) => r.reason)).toEqual(['Network down', 'Network down']);
  });
});

describe('runBulkAccept', () => {
  it('applies each group and keeps going after a refused one', async () => {
    mocks.setStatus.mockResolvedValue(['f1']);
    mocks.reviewLines.mockImplementation(async ({ battleId }) => {
      if (battleId === 'b2') throw new Error('The line has changed.');
    });
    mocks.accept.mockResolvedValue(undefined);

    const result = await runBulkAccept([
      facts('f1'),
      line('l1', 'b1'),
      line('l2', 'b1'),
      line('l3', 'b2'),
      avatar('a1'),
    ]);

    expect(mocks.setStatus).toHaveBeenCalledWith(['f1'], 'approved');
    expect(mocks.reviewLines).toHaveBeenCalledTimes(2);
    expect(mocks.reviewLines.mock.calls[0][0]).toMatchObject({
      battleId: 'b1',
      decisions: [
        { id: 'l1', decision: 'approve', suggested: 'new' },
        { id: 'l2', decision: 'approve', suggested: 'new' },
      ],
    });
    expect(mocks.accept).toHaveBeenCalledTimes(1);
    expect(result.applied).toEqual(['f1', 'l1', 'l2', 'a1']);
    expect(result.refused).toEqual([
      { row: expect.objectContaining({ id: 'l3' }), reason: 'The line has changed.' },
    ]);
  });

  it('sends no status update when nothing only needs approval', async () => {
    mocks.accept.mockResolvedValue(undefined);
    await runBulkAccept([avatar('a1')]);
    expect(mocks.setStatus).not.toHaveBeenCalled();
  });
});
