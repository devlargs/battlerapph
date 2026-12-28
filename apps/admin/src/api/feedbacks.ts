import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { FeedbackField, FeedbackPage, FeedbackRow, FeedbackStatus } from '@/types/database';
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

export interface Feedback {
  id: string;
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

const SLUG_TABLES: Record<FeedbackPage, string> = {
  emcee: 'emcees',
  battle: 'battles',
  verse: 'battles',
  league: 'leagues',
  location: 'locations',
  event: 'events',
  tournament: 'tournaments',
};

/** page -> (id -> slug) for the rows on screen. */
async function fetchSlugs(rows: FeedbackRow[]): Promise<Map<string, string | null>> {
  const idsByTable = new Map<string, Set<string>>();
  for (const row of rows) {
    const table = SLUG_TABLES[row.page];
    if (table && row.page_id) {
      idsByTable.set(table, (idsByTable.get(table) ?? new Set()).add(row.page_id));
    }
  }
  const slugs = new Map<string, string | null>();
  await Promise.all(
    [...idsByTable].map(async ([table, ids]) => {
      const found = unwrap(
        await supabase
          .from(table)
          .select('id, slug')
          .in('id', [...ids])
      ) as { id: string; slug: string | null }[];
      for (const item of found) {
        slugs.set(item.id, item.slug);
      }
    })
  );
  return slugs;
}

type FeedbackWithAuthor = FeedbackRow & {
  author: { id: string; first_name: string | null; last_name: string | null } | null;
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
  let query = supabase
    .from('feedbacks')
    .select('*, author:profiles!feedbacks_created_by_fkey(id, first_name, last_name)', {
      count: 'exact',
    });
  if (status) query = query.eq('status', status);
  if (pageFilter) query = query.eq('page', pageFilter);
  if (createdBy) query = query.eq('created_by', createdBy);
  const [from, to] = pageRange(page, limit).map((row) => Math.max(row - reviewedBefore, 0));
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(from, to);
  const rows = unwrap({ data, error }) as unknown as FeedbackWithAuthor[];
  const slugs = await fetchSlugs(rows);
  return {
    items: rows.map((row) => ({
      id: row.id,
      page: row.page,
      pageId: row.page_id,
      slug: slugs.get(row.page_id) ?? null,
      content: row.content,
      field: row.field,
      status: row.status,
      ipAddress: row.ip_address,
      createdBy: row.author
        ? { id: row.author.id, firstName: row.author.first_name, lastName: row.author.last_name }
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
 * Shows a review on the feedback's row without fetching the lists again. The row
 * keeps its place even if it no longer matches the status filter; every feedback
 * query is marked stale, so it is fetched when next shown.
 */
export async function showFeedbackStatus(id: string, status: FeedbackStatus) {
  queryClient.setQueriesData<Paginated<Feedback>>(
    { queryKey: [...feedbackKeys.all, 'list'] },
    (list) =>
      list && {
        ...list,
        items: list.items.map((item) => (item.id === id ? { ...item, status } : item)),
      }
  );
  await queryClient.invalidateQueries({ queryKey: feedbackKeys.all, refetchType: 'none' });
}

export async function updateFeedbackStatus({ id, status }: { id: string; status: FeedbackStatus }) {
  const [row] = expectRows(
    unwrap(
      await supabase
        .from('feedbacks')
        .update({ status })
        .eq('id', id)
        .select('id, status, updated_at')
    ),
    'update the feedback'
  );
  return row as Pick<FeedbackRow, 'id' | 'status' | 'updated_at'>;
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

/**
 * Applies a pending line correction with `approve_line_correction` (one transaction).
 * `suggested` is the text the admin reviewed: refused when its author changed it since.
 */
export async function approveLineCorrection({ id, suggested }: { id: string; suggested: string }) {
  return unwrap(
    await supabase.rpc('approve_line_correction', { p_feedback_id: id, p_suggested: suggested })
  ) as number;
}

export function useApproveLineCorrection() {
  return useMutation({
    mutationFn: approveLineCorrection,
    onSuccess: (_result, { id }) =>
      Promise.all([
        showFeedbackStatus(id, 'approved'),
        queryClient.invalidateQueries({ queryKey: battleKeys.all }),
      ]),
  });
}

/** How many annotations sit on one line (shown before a correction is approved). */
export function useLineAnnotationCount(battleId: string, lineUid: string | null, lineId: number) {
  return useQuery({
    queryKey: ['line-annotation-count', battleId, lineUid, lineId],
    enabled: Boolean(battleId),
    queryFn: async () => {
      let query = supabase
        .from('line_annotations')
        .select('id', { count: 'exact', head: true })
        .eq('battle_id', battleId);
      query = lineUid ? query.eq('line_uid', lineUid) : query.eq('line_id', lineId);
      const { count, error } = await query;
      if (error) throw error;
      return count ?? 0;
    },
  });
}
