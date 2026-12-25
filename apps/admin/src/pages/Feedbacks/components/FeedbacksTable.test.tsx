import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';

import '@testing-library/jest-dom';

import { act, fireEvent, render, screen } from '@testing-library/react';
import type { Feedback } from '@/api/feedbacks';
import { FeedbacksTable } from './FeedbacksTable';

const mocks = vi.hoisted(() => ({
  accept: vi.fn(),
  items: [] as unknown[],
  query: vi.fn(),
  success: vi.fn(),
  failure: vi.fn(),
}));

vi.mock('@mantine/modals', () => ({ modals: { openConfirmModal: vi.fn() } }));
vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('@/api/feedbacks', () => ({
  useFeedbacksQuery: (params: unknown) => {
    mocks.query(params);
    return {
      isLoading: false,
      isFetching: false,
      data: {
        items: mocks.items,
        pageInfo: { totalPages: 3, totalCount: 30, page: 1, limit: 10 },
      },
    };
  },
  useUpdateFeedbackStatus: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock('../lib/acceptFeedback', () => ({
  acceptSummary: () => 'What changes.',
  feedbackKind: () => 'line',
  useAcceptFeedback: () => ({ mutateAsync: mocks.accept, isPending: false, variables: undefined }),
}));
vi.mock('./FeedbackModal', () => ({ FeedbackModal: () => null }));
vi.mock('@/utils/showSuccessToast', () => ({ showSuccessToast: mocks.success }));
vi.mock('@/utils/handleApiError', () => ({ handleApiError: mocks.failure }));

const feedback = (overrides: Partial<Feedback> = {}): Feedback => ({
  id: 'fdb_1',
  page: 'verse',
  pageId: 'btl_1',
  slug: 'harlem-vs-katana',
  content: JSON.stringify({ lineId: 3, lineUid: 'u3', original: 'old', suggested: 'new' }),
  field: null,
  status: 'pending',
  ipAddress: '',
  createdBy: null,
  createdAt: '2026-12-25T00:00:00Z',
  updatedAt: '2026-12-25T00:00:00Z',
  ...overrides,
});

const show = (...items: Feedback[]) => {
  mocks.items = items;
  return render(
    <MantineProvider>
      <FeedbacksTable />
    </MantineProvider>
  );
};

const confirm = async () => {
  const options = vi.mocked(modals.openConfirmModal).mock.lastCall?.[0];
  await act(async () => options?.onConfirm?.());
};

describe('FeedbacksTable accept', () => {
  beforeEach(() => vi.resetAllMocks());

  it('accepts a pending row only after the confirmation', async () => {
    const item = feedback();
    show(item);
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(mocks.accept).not.toHaveBeenCalled();
    await confirm();
    expect(mocks.accept).toHaveBeenCalledWith(item);
    expect(mocks.success).toHaveBeenCalledWith('Feedback accepted');
  });

  it('says why when the approval is refused', async () => {
    const error = new Error('line_correction_stale');
    mocks.accept.mockRejectedValueOnce(error);
    show(feedback());
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    await confirm();
    expect(mocks.failure).toHaveBeenCalledWith(error, 'Could not accept the feedback');
    expect(mocks.success).not.toHaveBeenCalled();
  });

  it.each(['approved', 'rejected', 'withdrawn'] as const)(
    'offers no Accept on a %s row',
    (status) => {
      show(feedback({ status }));
      expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
      expect(screen.getByRole('button', { name: 'View' })).toBeInTheDocument();
    }
  );
});

describe('FeedbacksTable paging', () => {
  beforeEach(() => vi.resetAllMocks());

  it('starts later pages earlier by the rows reviewed so far, and resets on going back', () => {
    show(
      feedback({ status: 'approved' }),
      feedback({ id: 'fdb_2', status: 'rejected' }),
      feedback({ id: 'fdb_3' })
    );
    const open = (page: string) => fireEvent.click(screen.getByRole('button', { name: page }));
    const expectQuery = (page: number, reviewedBefore?: number) =>
      expect(mocks.query.mock.lastCall?.[0]).toMatchObject({ page, reviewedBefore });

    expectQuery(1, undefined);
    open('2');
    expectQuery(2, 2);
    open('3');
    expectQuery(3, 4);
    open('2');
    expectQuery(2, undefined);
  });
});
