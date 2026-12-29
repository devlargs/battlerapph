import { battleKeys } from '@/api/battles';
import {
  reviewLineCorrections,
  setPendingFeedbackStatus,
  showFeedbackStatus,
  showFeedbackStatuses,
  showLineCorrectionReview,
} from '@/api/feedbacks';
import { getErrorMessage } from '@/utils/handleApiError';
import { queryClient } from '@/utils/queryClient';
import {
  acceptFeedback,
  feedbackKind,
  lineApprovals,
  RECORD_KEYS,
  type ReviewedFeedback,
} from './acceptFeedback';

/**
 * How a bulk accept is sent: every item that is only marked approved in one
 * request, each battle's line corrections in one, and one per record change.
 */
export interface BulkAcceptPlan {
  notes: ReviewedFeedback[];
  lines: Map<string, ReviewedFeedback[]>;
  records: ReviewedFeedback[];
}

export function planBulkAccept(rows: ReviewedFeedback[]): BulkAcceptPlan {
  const plan: BulkAcceptPlan = { notes: [], lines: new Map(), records: [] };
  for (const row of rows) {
    const kind = feedbackKind(row);
    if (kind === 'note') {
      plan.notes.push(row);
    } else if (kind === 'line') {
      plan.lines.set(row.pageId, [...(plan.lines.get(row.pageId) ?? []), row]);
    } else {
      plan.records.push(row);
    }
  }
  return plan;
}

/** How many requests a bulk accept sends. */
export const bulkAcceptRequests = ({ notes, lines, records }: BulkAcceptPlan) =>
  (notes.length ? 1 : 0) + lines.size + records.length;

export interface BulkRefusal {
  row: ReviewedFeedback;
  reason: string;
}

export interface BulkResult {
  /** Ids of the rows that were reviewed. */
  applied: string[];
  refused: BulkRefusal[];
}

const NO_LONGER_PENDING = 'It was no longer pending.';

const itemIds = (rows: ReviewedFeedback[]) => rows.flatMap((row) => row.items.map(({ id }) => id));

/**
 * Sets one status on many rows in one request. A row counts as reviewed when any
 * of its items was still pending; a row with none left is refused.
 */
async function setRowsStatus(
  rows: ReviewedFeedback[],
  status: 'approved' | 'rejected'
): Promise<BulkResult> {
  if (!rows.length) return { applied: [], refused: [] };
  try {
    const changed = new Set(await setPendingFeedbackStatus(itemIds(rows), status));
    const applied = rows.filter((row) => row.items.some(({ id }) => changed.has(id)));
    await showFeedbackStatuses(
      applied.map((row) => row.id),
      status
    );
    return {
      applied: applied.map((row) => row.id),
      refused: rows
        .filter((row) => !applied.includes(row))
        .map((row) => ({ row, reason: NO_LONGER_PENDING })),
    };
  } catch (error) {
    const reason = getErrorMessage(error, 'Could not update the feedback');
    return { applied: [], refused: rows.map((row) => ({ row, reason })) };
  }
}

/** Rejects every picked row (all its corrections included) in one request. */
export const runBulkReject = (rows: ReviewedFeedback[]) => setRowsStatus(rows, 'rejected');

/**
 * Accepts every picked row as its own Accept does, one request per group, one
 * after another. A refused row changes nothing and does not stop the others.
 */
export async function runBulkAccept(rows: ReviewedFeedback[]): Promise<BulkResult> {
  const plan = planBulkAccept(rows);
  const result = await setRowsStatus(plan.notes, 'approved');
  const fail = (row: ReviewedFeedback, error: unknown) =>
    result.refused.push({ row, reason: getErrorMessage(error, 'Could not accept the feedback') });

  for (const [battleId, battleRows] of plan.lines) {
    try {
      const decisions = battleRows.flatMap(lineApprovals);
      await reviewLineCorrections({ battleId, decisions });
      await showLineCorrectionReview(decisions);
      result.applied.push(...battleRows.map((row) => row.id));
    } catch (error) {
      battleRows.forEach((row) => fail(row, error));
    }
  }
  if (plan.lines.size) {
    await queryClient.invalidateQueries({ queryKey: battleKeys.all });
  }

  const changedRecords = new Set<readonly unknown[]>();
  for (const row of plan.records) {
    try {
      await acceptFeedback(row);
      await showFeedbackStatus(row.id, 'approved');
      result.applied.push(row.id);
      const key = RECORD_KEYS[feedbackKind(row)];
      if (key) changedRecords.add(key);
    } catch (error) {
      fail(row, error);
    }
  }
  await Promise.all(
    [...changedRecords].map((queryKey) => queryClient.invalidateQueries({ queryKey }))
  );
  return result;
}
