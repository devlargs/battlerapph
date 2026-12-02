import type { LineAnnotation } from '#/lib/battle-lyrics/types'
import { requestApi } from '#/utils/requestApi'

type ApiLineAnnotation = {
  _id: string
  lineId: number
  start: number
  end: number
  body: string
  createdAt: string
  author: { username: string }
}

type ApiLineAnnotationsResponse = {
  annotations: ApiLineAnnotation[]
}

function normalizeYoutubeId(raw: string): string {
  const trimmed = raw.trim()
  const fromUrl = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  )
  if (fromUrl?.[1]) return fromUrl[1]
  return trimmed
}

export function mapApiAnnotation(item: ApiLineAnnotation): LineAnnotation {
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

export async function fetchAnnotationsByYoutubeId(
  rawYoutubeId: string,
): Promise<LineAnnotation[]> {
  const youtubeId = normalizeYoutubeId(rawYoutubeId)

  try {
    const data = await requestApi<ApiLineAnnotationsResponse>(
      `/annotations/by-youtube/${encodeURIComponent(youtubeId)}`,
    )
    return (data.annotations ?? []).map(mapApiAnnotation)
  } catch (err) {
    const status = (err as { status?: number }).status
    if (status === 404) return []
    return []
  }
}

export type CreateAnnotationInput = {
  youtubeId: string
  lineUid: string
  lineId: number
  start: number
  end: number
  body: string
}

export type CreateAnnotationResult =
  | { ok: true; annotation: LineAnnotation }
  | { ok: false; reason: 'unauthorized' | 'network_error' | 'validation_error' }

export async function createAnnotation(
  input: CreateAnnotationInput,
): Promise<CreateAnnotationResult> {
  try {
    const data = await requestApi<ApiLineAnnotation>('/annotations', {
      method: 'POST',
      withAuth: true,
      body: {
        youtubeId: normalizeYoutubeId(input.youtubeId),
        lineUid: input.lineUid,
        lineId: input.lineId,
        start: input.start,
        end: input.end,
        body: input.body,
      },
    })
    return { ok: true, annotation: mapApiAnnotation(data) }
  } catch (err) {
    const status = (err as { status?: number }).status
    if (status === 401) return { ok: false, reason: 'unauthorized' }
    return { ok: false, reason: 'network_error' }
  }
}
