import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';

import '@testing-library/jest-dom';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { Feedback } from '@/api/feedbacks';
import { FeedbacksTable } from './FeedbacksTable';

const mocks = vi.hoisted(() => ({
  accept: vi.fn(),
  review: vi.fn(),
  status: vi.fn(),
  items: [] as unknown[],
  query: vi.fn(),
  success: vi.fn(),
  venue: vi.fn(),
  failure: vi.fn(),
  bulkAccept: vi.fn(),
  bulkReject: vi.fn(),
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
  useUpdateFeedbackStatus: () => ({ mutateAsync: mocks.status }),
  useReviewLineCorrections: () => ({ mutateAsync: mocks.review }),
}));
vi.mock('../lib/acceptFeedback', () => ({
  acceptSummary: () => 'What changes.',
  feedbackFieldToLabel: (field: string) => field,
  feedbackKind: () => 'line',
  useAcceptFeedback: () => ({ mutateAsync: mocks.accept, isPending: false, variables: undefined }),
}));
vi.mock('@/api/venueCorrections', () => ({
  suggestedVenueName: ({ content }: Feedback) => content.match(/^Venue: (.+)$/)?.[1] ?? null,
  fetchVenueCorrection: mocks.venue,
}));
vi.mock('../lib/bulkReview', () => ({
  bulkAcceptRequests: () => 1,
  planBulkAccept: () => ({}),
  runBulkAccept: mocks.bulkAccept,
  runBulkReject: mocks.bulkReject,
}));
vi.mock('./FeedbackModal', () => ({ FeedbackModal: () => null }));
vi.mock('@/utils/showSuccessToast', () => ({ showSuccessToast: mocks.success }));
vi.mock('@/utils/handleApiError', () => ({ handleApiError: mocks.failure }));

const feedback = (overrides: Partial<Feedback> = {}): Feedback => ({
  id: 'fdb_1',
  items: [],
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

  it('keeps every row loading while its accept is in flight', async () => {
    const pending: Array<() => void> = [];
    mocks.accept.mockImplementation(() => new Promise<void>((done) => pending.push(done)));
    show(feedback({ id: 'fdb_1' }), feedback({ id: 'fdb_2' }));
    const [first, second] = screen.getAllByRole('button', { name: 'Accept' });
    const lastConfirm = () => vi.mocked(modals.openConfirmModal).mock.lastCall?.[0].onConfirm;
    fireEvent.click(first);
    const confirmFirst = lastConfirm();
    fireEvent.click(second);
    const confirmSecond = lastConfirm();
    await act(async () => {
      void confirmFirst?.();
      void confirmSecond?.();
    });
    const accepts = () =>
      screen.getAllByRole('button').filter((button) => button.hasAttribute('data-loading'));
    expect(accepts()).toHaveLength(2);
    await act(async () => pending.shift()?.());
    expect(accepts()).toHaveLength(1);
    await act(async () => pending.shift()?.());
    expect(accepts()).toHaveLength(0);
  });

  it('looks up the venue a correction names before the confirmation', async () => {
    const venue = { to: { id: 'loc_2', name: 'Tiu Theater' } };
    mocks.venue.mockResolvedValue(venue);
    const row = feedback({ page: 'event', field: 'facts', content: 'Venue: Tiu Theater' });
    show(row);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Accept' })));
    await confirm();
    expect(mocks.accept).toHaveBeenCalledWith({ ...row, venue });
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

describe('FeedbacksTable line corrections', () => {
  beforeEach(() => vi.resetAllMocks());

  const line = (id: string, original: string, suggested: string) => ({
    id,
    content: JSON.stringify({ lineId: 3, lineUid: id, original, suggested }),
  });
  const items = [line('fdb_1', 'old one', 'new one'), line('fdb_2', 'old two', 'new two')];

  it('shows how many lines a row holds and lists them all before accepting', () => {
    show(feedback({ items }));
    expect(screen.getByText('2 lines')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    render(
      <MantineProvider>
        {vi.mocked(modals.openConfirmModal).mock.lastCall?.[0].children}
      </MantineProvider>
    );
    ['old one', 'new one', 'old two', 'new two'].forEach((text) =>
      expect(screen.getByText(text)).toBeInTheDocument()
    );
  });

  it('rejects every pending line of the row in one request', async () => {
    show(feedback({ items }));
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    await confirm();
    expect(mocks.review).toHaveBeenCalledTimes(1);
    expect(mocks.review).toHaveBeenCalledWith({
      battleId: 'btl_1',
      decisions: [
        { id: 'fdb_1', decision: 'reject' },
        { id: 'fdb_2', decision: 'reject' },
      ],
    });
    expect(mocks.status).not.toHaveBeenCalled();
  });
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

describe('FeedbacksTable bulk review', () => {
  beforeEach(() => vi.resetAllMocks());

  const bar = () => within(screen.getByRole('region', { name: 'Picked feedback' }));
  const rows = () => [
    feedback({ id: 'fdb_1', slug: 'thike' }),
    feedback({ id: 'fdb_2', slug: 'luxuria' }),
    feedback({ id: 'fdb_3', slug: 'nikki', status: 'approved' }),
  ];

  it('picks every pending row from the header and none of the reviewed ones', () => {
    show(...rows());
    expect(screen.getByRole('checkbox', { name: 'Pick Nikki · 0 lines' })).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pick every pending row on this page' }));
    expect(screen.getByText('2 picked')).toBeInTheDocument();
    expect(bar().getByRole('button', { name: 'Accept 2' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryByText('2 picked')).toBeNull();
  });

  it('sends nothing until the review is confirmed, then accepts the picked rows', async () => {
    mocks.bulkAccept.mockResolvedValue({ applied: ['fdb_1', 'fdb_2'], refused: [] });
    show(...rows());
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pick every pending row on this page' }));
    await act(async () => fireEvent.click(bar().getByRole('button', { name: 'Accept 2' })));

    expect(await screen.findByText('Thike · 0 lines')).toBeInTheDocument();
    expect(screen.getByText('Luxuria · 0 lines')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mocks.bulkAccept).not.toHaveBeenCalled();
    expect(screen.getByText('2 picked')).toBeInTheDocument();

    await act(async () => fireEvent.click(bar().getByRole('button', { name: 'Accept 2' })));
    await act(async () =>
      fireEvent.click(
        within(await screen.findByRole('dialog')).getByRole('button', { name: 'Accept 2' })
      )
    );
    expect(mocks.bulkAccept).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'fdb_1' }),
      expect.objectContaining({ id: 'fdb_2' }),
    ]);
    expect(mocks.success).toHaveBeenCalledWith('2 accepted');
  });

  it('lists refused rows and keeps them picked', async () => {
    mocks.bulkReject.mockResolvedValue({
      applied: ['fdb_1'],
      refused: [{ row: rows()[1], reason: 'It was no longer pending.' }],
    });
    show(...rows());
    fireEvent.click(screen.getByRole('checkbox', { name: 'Pick every pending row on this page' }));
    await act(async () => fireEvent.click(bar().getByRole('button', { name: 'Reject 2' })));
    await act(async () =>
      fireEvent.click(
        within(await screen.findByRole('dialog')).getByRole('button', { name: 'Reject 2' })
      )
    );
    expect(mocks.bulkReject).toHaveBeenCalledTimes(1);
    expect(screen.getByText('1 rejected, 1 refused')).toBeInTheDocument();
    expect(screen.getByText(/It was no longer pending/)).toBeInTheDocument();
    expect(screen.getByText('1 picked')).toBeInTheDocument();
  });
});
