import { callRpc } from '../client'
import { type FeedbackRow, type MyFeedbackItem, toFeedbackItem } from './my-feedback'

export const USER_FEEDBACK_PAGE_SIZE = 20
export const USER_ANNOTATIONS_PAGE_SIZE = 20

export type UserFeedback = {
  username: string
  isPublic: boolean
  image: string | null
  firstName: string | null
  lastName: string | null
  props: number
  items: MyFeedbackItem[]
  totalCount: number
  approvedCount: number
  rejectedCount: number
}

type UserFeedbackRow = Omit<UserFeedback, 'items'> & { items: FeedbackRow[] | null }

// Null when nobody has that username. A user who keeps their feedback private
// comes back with `isPublic: false`, no items, zero counts, and the props of
// their annotations only.
export async function fetchUserFeedback(username: string, page = 1): Promise<UserFeedback | null> {
  const row = await callRpc<UserFeedbackRow | null>('web_user_feedback', {
    p_username: username,
    p_limit: USER_FEEDBACK_PAGE_SIZE,
    p_offset: (page - 1) * USER_FEEDBACK_PAGE_SIZE,
  })
  return row ? { ...row, items: (row.items ?? []).map(toFeedbackItem) } : null
}

export type UserAnnotation = {
  id: string
  lineId: number
  lineUid: string
  lineText: string
  start: number
  end: number
  body: string
  createdAt: string
  battle: { name: string; slug: string }
}

export type UserAnnotations = {
  items: UserAnnotation[]
  totalCount: number
}

export async function fetchUserAnnotations(username: string, page = 1): Promise<UserAnnotations> {
  const row = await callRpc<UserAnnotations | null>('web_user_annotations', {
    p_username: username,
    p_limit: USER_ANNOTATIONS_PAGE_SIZE,
    p_offset: (page - 1) * USER_ANNOTATIONS_PAGE_SIZE,
  })
  return row ?? { items: [], totalCount: 0 }
}

export async function fetchLastUpdatedBy(recordId: string): Promise<string | null> {
  const row = await callRpc<{ username: string } | null>('web_last_updated_by', { p_id: recordId })
  return row?.username ?? null
}
