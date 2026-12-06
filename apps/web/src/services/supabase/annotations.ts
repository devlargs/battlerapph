import {
  annotationWriteFailure,
  type AnnotationWriteFailure,
} from '#/lib/battle-lyrics/annotation-errors'
import type { LineAnnotation } from '#/lib/battle-lyrics/types'
import { callRpc, getSupabase } from '#/services/supabase/client'

type AnnotationRow = {
  _id: string
  lineId: number
  start: number
  end: number
  body: string
  createdAt: string
  authorId?: string | null
  author: { username: string }
}

type PublicProfile = { id: string; username: string }

export function mapAnnotation(item: AnnotationRow): LineAnnotation {
  return {
    id: item._id,
    lineId: item.lineId,
    start: item.start,
    end: item.end,
    body: item.body,
    author: item.author.username,
    authorId: item.authorId ?? undefined,
    createdAt: new Date(item.createdAt).getTime(),
  }
}

export async function fetchBattleAnnotations(
  battleId: string,
): Promise<LineAnnotation[]> {
  try {
    const rows = await callRpc<AnnotationRow[] | null>('web_battle_annotations', {
      p_battle_id: battleId,
    })
    return (rows ?? []).map(mapAnnotation)
  } catch {
    return []
  }
}

export type CreateAnnotationInput = {
  battleId: string
  lineUid: string
  lineId: number
  start: number
  end: number
  body: string
}

export type CreateAnnotationResult =
  | { ok: true; annotation: LineAnnotation }
  | { ok: false; reason: AnnotationWriteFailure }

async function authorName(userId: string | null): Promise<string> {
  if (!userId) return 'You'
  const profiles = await callRpc<PublicProfile[] | null>('public_profiles', {
    ids: [userId],
  }).catch(() => null)
  return profiles?.[0]?.username ?? 'You'
}

export async function createAnnotation(
  input: CreateAnnotationInput,
): Promise<CreateAnnotationResult> {
  try {
    const supabase = getSupabase()
    const { data: sessionData } = await supabase.auth.getSession()
    if (!sessionData.session) return { ok: false, reason: 'unauthorized' }

    const { data, error } = await supabase
      .from('line_annotations')
      .insert({
        battle_id: input.battleId,
        line_uid: input.lineUid,
        line_id: input.lineId,
        start_index: input.start,
        end_index: input.end,
        body: input.body,
      })
      .select('id, line_id, start_index, end_index, body, created_at, created_by')
      .single()

    if (error) return { ok: false, reason: annotationWriteFailure(error) }

    return {
      ok: true,
      annotation: mapAnnotation({
        _id: data.id,
        lineId: data.line_id,
        start: data.start_index,
        end: data.end_index,
        body: data.body,
        createdAt: data.created_at,
        authorId: data.created_by,
        author: { username: await authorName(data.created_by) },
      }),
    }
  } catch {
    return { ok: false, reason: 'network_error' }
  }
}

export type AnnotationChangeResult =
  | { ok: true }
  | { ok: false; reason: AnnotationWriteFailure }

export type UpdateAnnotationInput = {
  id: string
  start: number
  end: number
  body: string
}

type ChangeResponse = {
  data: { id: string }[] | null
  error: { code?: string; message?: string } | null
}

function changeOutcome({ data, error }: ChangeResponse): AnnotationChangeResult {
  if (error) return { ok: false, reason: annotationWriteFailure(error) }
  if (!data || data.length === 0) return { ok: false, reason: 'unauthorized' }
  return { ok: true }
}

async function hasSession(): Promise<boolean> {
  const { data } = await getSupabase().auth.getSession()
  return Boolean(data.session)
}

export async function updateAnnotation(
  input: UpdateAnnotationInput,
): Promise<AnnotationChangeResult> {
  try {
    if (!(await hasSession())) return { ok: false, reason: 'unauthorized' }
    const response = await getSupabase()
      .from('line_annotations')
      .update({ start_index: input.start, end_index: input.end, body: input.body })
      .eq('id', input.id)
      .select('id')
    return changeOutcome(response)
  } catch {
    return { ok: false, reason: 'network_error' }
  }
}

export async function deleteAnnotation(id: string): Promise<AnnotationChangeResult> {
  try {
    if (!(await hasSession())) return { ok: false, reason: 'unauthorized' }
    const response = await getSupabase()
      .from('line_annotations')
      .delete()
      .eq('id', id)
      .select('id')
    return changeOutcome(response)
  } catch {
    return { ok: false, reason: 'network_error' }
  }
}
