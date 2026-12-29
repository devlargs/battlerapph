import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type {
  FeedbackField,
  FeedbackInboxRow,
  FeedbackPage,
  FeedbackRow,
  FeedbackStatus,
  VerseLineJson,
} from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import { battleKeys } from './battles';
import {
  expectRows,
  pageRange,
  resolveOrder,
  toPageInfo,
  unwrap,
  type ListParams,
  type Paginated,
} from './client';
import { removeSuggestedPicture } from './suggestedPictures';

export const FEEDBACK_STATUSES: FeedbackStatus[] = ['pending', 'approved', 'rejected', 'withdrawn'];

export interface FeedbackItem {
  id: string;
  content: string;
}

/**
 * One row of the feedback list. A user's line corrections of one battle with the
 * same status are one row; `items` holds each of them, newest first. Any other
 * feedback has itself as its only item. `id` and `content` are the newest item's.
 */
export interface Feedback {
  id: string;
  items: FeedbackItem[];
  page: FeedbackPage;
  pageId: string;
  /** Slug of the emcee/battle/league/location the feedback is about. */
  slug: string | null;
  content: string;
  field: FeedbackField | null;
  status: FeedbackStatus;
  ipAddress: string;
  createdBy: { id: string; firstName: string | null; lastName: string | null } | null;
  createdAt: string;
  updatedAt: string;
}

export type FeedbackSortBy = 'createdAt' | 'page' | 'pageId' | 'content' | 'status';

export interface FeedbackListParams extends ListParams<FeedbackSortBy> {
  status?: FeedbackStatus;
  pageFilter?: FeedbackPage;
  /** Profile id of the author. */
  createdBy?: string;
  /**
   * Rows reviewed on earlier pages that left the filtered list since: the page
   * starts that many rows earlier, so none is skipped.
   */
  reviewedBefore?: number;
}

export const feedbackKeys = {
  all: ['feedbacks'] as const,
  list: (params: FeedbackListParams) => ['feedbacks', 'list', params] as const,
};

export async function fetchFeedbacks(params: FeedbackListParams): Promise<Paginated<Feedback>> {
  const { page = 1, limit = 10, status, pageFilter, createdBy, reviewedBefore = 0 } = params;
  const order = resolveOrder(params, {
    createdAt: 'created_at',
    page: 'page',
    pageId: 'page_id',
    content: 'content',
    status: 'status',
  });
  let query = supabase.from('feedback_inbox').select('*', { count: 'exact' });
  if (status) query = query.eq('status', status);
  if (pageFilter) query = query.eq('page', pageFilter);
  if (createdBy) query = query.eq('created_by', createdBy);
  const [from, to] = pageRange(page, limit).map((row) => Math.max(row - reviewedBefore, 0));
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .order('id', { ascending: true })
    .range(from, to);
  const rows = unwrap({ data, error }) as unknown as FeedbackInboxRow[];
  return {
    items: rows.map((row) => ({
      id: row.id,
      items: row.items,
      page: row.page,
      pageId: row.page_id,
      slug: row.slug,
      content: row.content,
      field: row.field,
      status: row.status,
      ipAddress: row.ip_address,
      createdBy: row.created_by
        ? {
            id: row.created_by,
            firstName: row.author_first_name,
            lastName: row.author_last_name,
          }
        : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    pageInfo: {
      ...toPageInfo((count ?? 0) + reviewedBefore, page, limit),
      totalCount: count ?? 0,
    },
  };
}

export function useFeedbacksQuery(params: FeedbackListParams) {
  return useQuery({ queryKey: feedbackKeys.list(params), queryFn: () => fetchFeedbacks(params) });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: feedbackKeys.all });

/**
 * Shows a review on its row without fetching the lists again. The row keeps its
 * place even if it no longer matches the status filter; every feedback query is
 * marked stale, so it is fetched when next shown.
 */
async function changeListedFeedback(change: (item: Feedback) => Feedback) {
  queryClient.setQueriesData<Paginated<Feedback>>(
    { queryKey: [...feedbackKeys.all, 'list'] },
    (list) => list && { ...list, items: list.items.map(change) }
  );
  await queryClient.invalidateQueries({ queryKey: feedbackKeys.all, refetchType: 'none' });
}

export const showFeedbackStatus = (id: string, status: FeedbackStatus) =>
  changeListedFeedback((item) => (item.id === id ? { ...item, status } : item));

/** Shows one review on many rows at once (rows are matched by their own `id`). */
export const showFeedbackStatuses = (ids: string[], status: FeedbackStatus) => {
  const reviewed = new Set(ids);
  return changeListedFeedback((item) => (reviewed.has(item.id) ? { ...item, status } : item));
};

/**
 * Sets the status of many feedback items in one request, touching only those
 * still pending. Returns the ids it changed; the others were no longer pending.
 */
export async function setPendingFeedbackStatus(
  ids: string[],
  status: 'approved' | 'rejected'
): Promise<string[]> {
  if (!ids.length) return [];
  const rows = unwrap(
    await supabase
      .from('feedbacks')
      .update({ status })
      .in('id', ids)
      .eq('status', 'pending')
      .select('id')
  ) as { id: string }[];
  return rows.map((row) => row.id);
}

/** `ids` are all items of the row (default: only `id`, the row's own). */
export async function updateFeedbackStatus({
  id,
  ids = [id],
  status,
}: {
  id: string;
  ids?: string[];
  status: FeedbackStatus;
}) {
  expectRows(
    unwrap(await supabase.from('feedbacks').update({ status }).in('id', ids).select('id')),
    'update the feedback'
  );
  return { id, status };
}

export function useUpdateFeedbackStatus() {
  return useMutation({
    mutationFn: updateFeedbackStatus,
    onSuccess: (row) => showFeedbackStatus(row.id, row.status),
  });
}

export function useDeleteFeedback() {
  return useMutation({
    mutationFn: async (id: string) => {
      const [row] = expectRows(
        unwrap(
          await supabase.from('feedbacks').delete().eq('id', id).select('id, page, field, content')
        ),
        'delete the feedback'
      ) as Pick<FeedbackRow, 'id' | 'page' | 'field' | 'content'>[];
      if (row.page === 'emcee' && row.field === 'image') {
        await removeSuggestedPicture(row.content);
      }
    },
    onSuccess: invalidate,
  });
}

/** Counts per status (client-side head counts). */
export async function fetchFeedbackStats(): Promise<Record<FeedbackStatus, number>> {
  const counts = await Promise.all(
    FEEDBACK_STATUSES.map(async (status) => {
      const { count, error } = await supabase
        .from('feedbacks')
        .select('id', { count: 'exact', head: true })
        .eq('status', status);
      if (error) throw error;
      return [status, count ?? 0] as const;
    })
  );
  return Object.fromEntries(counts) as Record<FeedbackStatus, number>;
}

export interface LineCorrectionDecision {
  id: string;
  decision: 'approve' | 'reject';
  /** The text the admin read; an approval is refused when its author changed it since. */
  suggested?: string;
}

/**
 * Shows a review of line corrections on their row: the ones still waiting stay on
 * it as pending; with none left it takes the outcome (approved if any line was).
 */
export const showLineCorrectionReview = (decisions: LineCorrectionDecision[]) => {
  const decided = new Map(decisions.map(({ id, decision }) => [id, decision]));
  return changeListedFeedback((row) => {
    if (!row.items.some((item) => decided.has(item.id))) {
      return row;
    }
    const waiting = row.items.filter((item) => !decided.has(item.id));
    if (waiting.length > 0) {
      return { ...row, items: waiting, content: waiting[0].content };
    }
    const approved = row.items.some((item) => decided.get(item.id) === 'approve');
    return { ...row, status: approved ? 'approved' : 'rejected' };
  });
};

/**
 * Applies every decision about one battle's line corrections in one transaction
 * and one verse save, or changes nothing (`review_line_corrections`).
 */
export async function reviewLineCorrections({
  battleId,
  decisions,
}: {
  battleId: string;
  decisions: LineCorrectionDecision[];
}) {
  return unwrap(
    await supabase.rpc('review_line_corrections', { p_battle: battleId, p_decisions: decisions })
  ) as number | null;
}

export function useReviewLineCorrections() {
  return useMutation({
    mutationFn: reviewLineCorrections,
    onSuccess: (_result, { decisions }) =>
      Promise.all([
        showLineCorrectionReview(decisions),
        decisions.some(({ decision }) => decision === 'approve')
          ? queryClient.invalidateQueries({ queryKey: battleKeys.all })
          : null,
      ]),
  });
}

export interface LineCorrectionsReviewData {
  battle: { id: string; name: string } | null;
  lines: VerseLineJson[];
  taggedLineIds: number[];
  annotations: { lineUid: string | null; lineId: number | null; count: number }[];
  items: { id: string; status: FeedbackStatus; content: string; createdAt: string }[];
}

/** Everything a review of line corrections shows, in one request, read again on every opening. */
export function useLineCorrectionsQuery(battleId: string, ids: string[]) {
  return useQuery({
    queryKey: [...feedbackKeys.all, 'corrections', battleId, ids],
    refetchOnMount: 'always',
    // A refetch behind the admin's back could swap a text they already read.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    gcTime: 0,
    queryFn: async () =>
      unwrap(
        await supabase.rpc('admin_line_corrections', { p_battle: battleId, p_ids: ids })
      ) as LineCorrectionsReviewData,
  });
}
