import { QueryObserver } from '@tanstack/react-query';
import { queryClient } from '@/utils/queryClient';
import { feedbackKeys, fetchFeedbacks, showFeedbackStatus } from './feedbacks';

const mocks = vi.hoisted(() => ({ range: vi.fn() }));

vi.mock('@/lib/supabase', () => {
  const query = {
    select: () => query,
    eq: () => query,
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

describe('fetchFeedbacks', () => {
  it('starts a page earlier by the rows reviewed before it', async () => {
    mocks.range.mockResolvedValue({ data: [], count: 16, error: null });
    const { pageInfo } = await fetchFeedbacks({ page: 2, status: 'pending', reviewedBefore: 4 });
    expect(mocks.range).toHaveBeenCalledWith(6, 15);
    expect(pageInfo).toMatchObject({ totalCount: 16, totalPages: 2 });
  });
});
