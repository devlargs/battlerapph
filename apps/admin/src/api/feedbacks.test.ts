import { QueryObserver } from '@tanstack/react-query';
import { queryClient } from '@/utils/queryClient';
import {
  feedbackKeys,
  fetchFeedbacks,
  setPendingFeedbackStatus,
  showFeedbackStatus,
  showFeedbackStatuses,
  showLineCorrectionReview,
  type Feedback,
} from './feedbacks';

const mocks = vi.hoisted(() => ({ range: vi.fn(), select: vi.fn(), eq: vi.fn(), in: vi.fn() }));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: (...args: unknown[]) => mocks.select(...args) ?? query,
    eq: (...args: unknown[]) => {
      mocks.eq(...args);
      return query;
    },
    in: (...args: unknown[]) => {
      mocks.in(...args);
      return query;
    },
    update: () => query,
    order: () => query,
    range: mocks.range,
  };
  return { supabase: { from: () => query } };
});

describe('showFeedbackStatus', () => {
  it('changes only the reviewed row of a list on screen, without fetching it again', async () => {
    const queryKey = feedbackKeys.list({ page: 1, status: 'pending' });
    const queryFn = vi.fn();
    const other = { id: 'fdb_2', status: 'pending' };
    queryClient.setQueryData(queryKey, { items: [{ id: 'fdb_1', status: 'pending' }, other] });
    const stop = new QueryObserver(queryClient, { queryKey, queryFn }).subscribe(() => {});

    await showFeedbackStatus('fdb_1', 'rejected');

    expect(queryClient.getQueryData(queryKey)).toEqual({
      items: [{ id: 'fdb_1', status: 'rejected' }, other],
    });
    expect(queryFn).not.toHaveBeenCalled();
    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true);
    stop();
    queryClient.clear();
  });
});

describe('showLineCorrectionReview', () => {
  const queryKey = feedbackKeys.list({ page: 1, status: 'pending' });
  const rowAfter = async (...args: Parameters<typeof showLineCorrectionReview>) => {
    queryClient.setQueryData(queryKey, {
      items: [
        {
          id: 'a',
          status: 'pending',
          content: 'A',
          items: [
            { id: 'a', content: 'A' },
            { id: 'b', content: 'B' },
          ],
        },
        { id: 'c', status: 'pending', content: 'C', items: [{ id: 'c', content: 'C' }] },
      ],
    });
    await showLineCorrectionReview(...args);
    const { items } = queryClient.getQueryData<{ items: Feedback[] }>(queryKey)!;
    expect(items[1]).toMatchObject({ id: 'c', status: 'pending' });
    queryClient.clear();
    return items[0];
  };

  it('keeps a partly reviewed row pending with the lines still waiting', async () => {
    expect(await rowAfter([{ id: 'a', decision: 'approve' }])).toMatchObject({
      id: 'a',
      status: 'pending',
      content: 'B',
      items: [{ id: 'b' }],
    });
  });

  it('gives a fully reviewed row its outcome', async () => {
    const reject = (id: string) => ({ id, decision: 'reject' as const });
    expect(await rowAfter([reject('a'), { id: 'b', decision: 'approve' }])).toMatchObject({
      status: 'approved',
    });
    expect(await rowAfter([reject('a'), reject('b')])).toMatchObject({ status: 'rejected' });
  });
});

describe('fetchFeedbacks', () => {
  it('starts a page earlier by the rows reviewed before it', async () => {
    mocks.range.mockResolvedValue({ data: [], count: 16, error: null });
    const { pageInfo } = await fetchFeedbacks({ page: 2, status: 'pending', reviewedBefore: 4 });
    expect(mocks.range).toHaveBeenCalledWith(6, 15);
    expect(pageInfo).toMatchObject({ totalCount: 16, totalPages: 2 });
  });
});

describe('setPendingFeedbackStatus', () => {
  it('changes only pending items, in one request, and returns those it changed', async () => {
    mocks.select.mockReturnValueOnce(Promise.resolve({ data: [{ id: 'a' }], error: null }));
    expect(await setPendingFeedbackStatus(['a', 'b'], 'rejected')).toEqual(['a']);
    expect(mocks.in).toHaveBeenCalledWith('id', ['a', 'b']);
    expect(mocks.eq).toHaveBeenCalledWith('status', 'pending');
  });

  it('sends nothing for no ids', async () => {
    mocks.select.mockClear();
    expect(await setPendingFeedbackStatus([], 'approved')).toEqual([]);
    expect(mocks.select).not.toHaveBeenCalled();
  });
});

describe('showFeedbackStatuses', () => {
  it('changes every reviewed row at once', async () => {
    const queryKey = feedbackKeys.list({ page: 1, status: 'pending' });
    queryClient.setQueryData(queryKey, {
      items: [
        { id: 'a', status: 'pending' },
        { id: 'b', status: 'pending' },
        { id: 'c', status: 'pending' },
      ],
    });
    await showFeedbackStatuses(['a', 'c'], 'approved');
    expect(
      queryClient.getQueryData<{ items: Feedback[] }>(queryKey)!.items.map((i) => i.status)
    ).toEqual(['approved', 'pending', 'approved']);
    queryClient.clear();
  });
});
