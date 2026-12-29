import { callRpc, client, DataError } from '../client'
import { LINE_ANCHOR_PREFIX } from '../lyrics/line-anchor'

export type FeedbackStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn'
export type FeedbackPage = 'emcee' | 'battle' | 'verse' | 'league' | 'location' | 'event' | 'tournament'

export const MY_FEEDBACK_PAGE_SIZE = 20

export type MyFeedbackLineCorrection = {
  original: string
  suggested: string
  lineAnchor: string
}

export type MyFeedbackItem = {
  id: string
  page: FeedbackPage
  pageId: string
  field: string | null
  status: FeedbackStatus
  content: string
  lineCorrection: MyFeedbackLineCorrection | null
  createdAt: string
  updatedAt: string
  target: { name: string; slug: string } | null
}

export type MyFeedbackPage = {
  items: MyFeedbackItem[]
  totalCount: number
}

export type FeedbackRow = Omit<MyFeedbackItem, 'lineCorrection'>

export function parseLineCorrectionContent(content: string): MyFeedbackLineCorrection | null {
  try {
    const value = JSON.parse(content) as Record<string, unknown>
    if (
      !value ||
      typeof value.lineId !== 'number' ||
      typeof value.original !== 'string' ||
      typeof value.suggested !== 'string'
    ) {
      return null
    }
    const uid = typeof value.lineUid === 'string' ? value.lineUid.replace(/[^A-Za-z0-9_-]/g, '') : ''
    return {
      original: value.original,
      suggested: value.suggested,
      lineAnchor: `${LINE_ANCHOR_PREFIX}${uid || value.lineId}`,
    }
  } catch {
    return null
  }
}

export function toFeedbackItem(row: FeedbackRow): MyFeedbackItem {
  return {
    ...row,
    lineCorrection: row.page === 'verse' ? parseLineCorrectionContent(row.content) : null,
  }
}

export async function fetchMyFeedback({
  status = null,
  offset = 0,
  limit = MY_FEEDBACK_PAGE_SIZE,
}: {
  status?: FeedbackStatus | null
  offset?: number
  limit?: number
} = {}): Promise<MyFeedbackPage> {
  const page = await callRpc<{ items: FeedbackRow[] | null; totalCount: number } | null>(
    'web_my_feedback',
    { p_status: status, p_limit: limit, p_offset: offset },
  )
  return {
    items: (page?.items ?? []).map(toFeedbackItem),
    totalCount: page?.totalCount ?? 0,
  }
}

// `id` is null for a correction sent a moment ago: `submit` does not return it.
export type PendingLineCorrection = {
  id: string | null
  lineId: number
  lineUid: string | null
  suggested: string
}

// The caller's own corrections still waiting for review on one battle. RLS
// also shows an admin everyone's rows, hence the author filter.
export async function fetchMyPendingLineCorrections(
  battleId: string,
  userId: string,
): Promise<PendingLineCorrection[]> {
  const { data, error } = await (await client())
    .from('feedbacks')
    .select('id, content')
    .eq('page', 'verse')
    .eq('page_id', battleId)
    .eq('status', 'pending')
    .eq('created_by', userId)
  if (error) throw new DataError(error.message)
  const pending: PendingLineCorrection[] = []
  for (const row of (data ?? []) as { id: string; content: string }[]) {
    try {
      const value = JSON.parse(row.content) as Record<string, unknown>
      if (typeof value?.lineId !== 'number' || typeof value.suggested !== 'string') continue
      pending.push({
        id: row.id,
        lineId: value.lineId,
        lineUid: typeof value.lineUid === 'string' && value.lineUid ? value.lineUid : null,
        suggested: value.suggested,
      })
    } catch {
      continue
    }
  }
  return pending
}

export type WithdrawFeedbackResult =
  | { ok: true; status: FeedbackStatus; updatedAt: string }
  | { ok: false; reason: 'not_withdrawable' | 'network_error' }

export async function withdrawFeedback(id: string): Promise<WithdrawFeedbackResult> {
  try {
    const row = await callRpc<{ status: FeedbackStatus; updatedAt: string }>('withdraw_feedback', {
      p_id: id,
    })
    return { ok: true, status: row.status, updatedAt: row.updatedAt }
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    return {
      ok: false,
      reason: message.startsWith('feedback_not_withdrawable') ? 'not_withdrawable' : 'network_error',
    }
  }
}
