import type { LineAnnotation } from '#/lib/battle-lyrics/types'
import { callRpc, getSupabase } from '#/services/supabase/client'

type AnnotationRow = {
  _id: string
  lineId: number
  start: number
  end: number
  body: string
  createdAt: string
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
  | { ok: false; reason: 'unauthorized' | 'network_error' | 'validation_error' }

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

    if (error) {
      if (error.code === '42501') return { ok: false, reason: 'unauthorized' }
      if (error.code === '23514' || error.code === '23503') {
        return { ok: false, reason: 'validation_error' }
      }
      return { ok: false, reason: 'network_error' }
    }

    return {
      ok: true,
      annotation: mapAnnotation({
        _id: data.id,
        lineId: data.line_id,
        start: data.start_index,
        end: data.end_index,
        body: data.body,
        createdAt: data.created_at,
        author: { username: await authorName(data.created_by) },
      }),
    }
  } catch {
    return { ok: false, reason: 'network_error' }
  }
}
