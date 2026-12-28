import { MantineProvider } from '@mantine/core';

import '@testing-library/jest-dom';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { Feedback, LineCorrectionsReviewData } from '@/api/feedbacks';
import { LineCorrectionsReview } from './LineCorrectionsReview';

const mocks = vi.hoisted(() => ({
  data: null as unknown,
  review: vi.fn(),
  refetch: vi.fn(),
  failure: vi.fn(),
  done: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/api/feedbacks', () => ({
  useLineCorrectionsQuery: () => ({
    data: mocks.data,
    isPending: false,
    isFetching: false,
    refetch: mocks.refetch,
  }),
  useReviewLineCorrections: () => ({ mutateAsync: mocks.review, isPending: false }),
}));
vi.mock('@/utils/showSuccessToast', () => ({ showSuccessToast: vi.fn() }));
vi.mock('@/utils/handleApiError', () => ({
  handleApiError: mocks.failure,
  getErrorMessage: () => 'error',
}));

const item = (line: number, suggested: string, original = `text ${line}`) => ({
  id: `fdb_${line}`,
  status: 'pending' as const,
  content: JSON.stringify({ lineId: line, lineUid: `u${line}`, original, suggested }),
  createdAt: '',
});

const show = (items: LineCorrectionsReviewData['items']) => {
  mocks.data = {
    battle: { id: 'btl_1', name: 'Loonie vs Abra' },
    lines: Array.from({ length: 9 }, (_, index) => ({
      id: index + 1,
      uid: `u${index + 1}`,
      timestamp: index,
      roundNumber: 1,
      speaker: 'Loonie',
      text: `text ${index + 1}`,
    })),
    taggedLineIds: [],
    annotations: [],
    items,
  } satisfies LineCorrectionsReviewData;
  const feedback = { pageId: 'btl_1', items, createdBy: null } as unknown as Feedback;
  render(
    <MantineProvider>
      <LineCorrectionsReview feedback={feedback} onDone={mocks.done} />
    </MantineProvider>
  );
};
const decide = (line: number, decision: string) =>
  fireEvent.click(
    within(screen.getByRole('region', { name: `Line ${line}` })).getByLabelText(decision)
  );
const press = (name: string) =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name })));

describe('LineCorrectionsReview', () => {
  beforeEach(() => vi.resetAllMocks());

  it('approves every line with one request', async () => {
    show([item(2, 'fixed two'), item(5, 'fixed five')]);
    await press('Approve 2 lines');
    expect(mocks.review).toHaveBeenCalledTimes(1);
    expect(mocks.review).toHaveBeenCalledWith({
      battleId: 'btl_1',
      decisions: [
        { id: 'fdb_2', decision: 'approve', suggested: 'fixed two' },
        { id: 'fdb_5', decision: 'approve', suggested: 'fixed five' },
      ],
    });
    expect(mocks.done).toHaveBeenCalled();
  });

  it('sends mixed decisions together and leaves out the lines kept for later', async () => {
    show([item(2, 'fixed two'), item(5, 'fixed five'), item(7, 'fixed seven')]);
    decide(5, 'Reject');
    decide(7, 'Later');
    expect(screen.getByText('1 correction will stay pending')).toBeInTheDocument();
    await press('Approve 1, reject 1');
    expect(mocks.review.mock.lastCall?.[0].decisions).toMatchObject([
      { id: 'fdb_2', decision: 'approve' },
      { id: 'fdb_5', decision: 'reject' },
    ]);
  });

  it('shows only the corrected lines until a collapsed run is expanded', async () => {
    show([item(2, 'fixed two')]);
    expect(screen.queryByText('text 4')).toBeNull();
    await press('7 unchanged lines');
    expect(screen.getAllByText('text 4')).toHaveLength(2);
  });

  it('starts a line that was edited since on Later and does not offer Approve', async () => {
    show([item(2, 'fixed two', 'older text'), item(5, 'fixed five')]);
    const line = within(screen.getByRole('region', { name: 'Line 2' }));
    expect(line.getByText(/now reads “text 2”/)).toBeInTheDocument();
    expect(line.getByLabelText('Approve')).toBeDisabled();
    await press('Approve all');
    expect(screen.getByRole('button', { name: 'Approve 1 line' })).toBeEnabled();
  });

  it('stays open after a refusal, with a text the fan changed no longer on Approve', async () => {
    show([item(2, 'fixed two'), item(5, 'fixed five')]);
    const fresh = [item(2, 'fixed two'), item(5, 'something else')];
    mocks.review.mockRejectedValueOnce(new Error('line_correction_changed'));
    mocks.refetch.mockResolvedValueOnce({ data: { items: fresh } });
    await press('Approve 2 lines');
    expect(mocks.failure).toHaveBeenCalled();
    expect(mocks.done).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Approve 1 line' })).toBeInTheDocument();
  });

  it('shows markup in a suggestion as text', () => {
    show([item(2, '<img src=x onerror="alert(1)">')]);
    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByText(/onerror/)).toBeInTheDocument();
  });
});
