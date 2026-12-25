// YouTube work the browser cannot do with the API key hidden: importing a
// battle's thumbnail into Storage, totalling view/like counts, and a
// once-a-day refresh of a battle's counts (which also records the
// first video's publish time, duration and whether it has a 1280x720
// thumbnail, for the page's structured data and share image).
//
// thumbnail / stats: admins only (re-checked against profiles.role).
// refresh: anyone. The caller only names a battle; claim_youtube_refresh()
// decides whether YouTube is asked (once a day per battle, 30 an hour per
// address, 2,000 a day in all; the secret key skips the last two).

import {
  bearer,
  clientIp,
  isSecretKey,
  json,
  readBody,
  RequestError,
  requireRole,
  requireString,
  serve,
  serviceClient,
} from '../_shared/http.ts'
import {
  hasHdThumbnail,
  looksLikeSecretKey,
  refusedClaim,
  statsFor,
  statsIds,
  videoId,
  type RefreshClaim,
} from './videos.ts'

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'battle'
}

// "PT1H2M3S" / "P1DT2M" -> seconds; null for anything else (live streams
// report "P0D").
function isoDurationSeconds(value: unknown): number | null {
  if (typeof value !== 'string') return null
  const match = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/)
  if (!match) return null
  const [, d, h, m, s] = match.map((part) => Number(part ?? 0))
  const total = d * 86400 + h * 3600 + m * 60 + s
  return total > 0 ? total : null
}

type VideoDetails = { views: number; likes: number; publishedAt: string | null; durationSeconds: number | null }

// One videos.list call (1 quota unit) for the counts, publish time and
// duration of a single video. Nulls/zeros when YouTube returns nothing.
async function detailsFor(id: string): Promise<VideoDetails> {
  const empty = { views: 0, likes: 0, publishedAt: null, durationSeconds: null }
  const key = Deno.env.get('YOUTUBE_API_KEY')
  if (!key) return empty
  const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet,contentDetails&id=${id}&key=${key}`
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!response.ok) return empty
    const item = (await response.json()).items?.[0]
    if (!item) return empty
    const published = typeof item.snippet?.publishedAt === 'string' ? new Date(item.snippet.publishedAt) : null
    return {
      views: Number(item.statistics?.viewCount ?? 0),
      likes: Number(item.statistics?.likeCount ?? 0),
      publishedAt: published && !Number.isNaN(published.getTime()) ? published.toISOString() : null,
      durationSeconds: isoDurationSeconds(item.contentDetails?.duration),
    }
  } catch {
    return empty
  }
}

async function downloadThumbnail(id: string): Promise<Uint8Array> {
  for (const size of ['maxresdefault', 'sddefault', 'hqdefault']) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${size}.jpg`)
    if (response.ok) {
      const bytes = new Uint8Array(await response.arrayBuffer())
      if (bytes.byteLength > 2000) return bytes
    }
  }
  throw new RequestError('Could not download the video thumbnail.', 502)
}

serve(async (request) => {
  const body = await readBody(request)
  const action = requireString(body, 'action', 20)
  const service = serviceClient()

  if (action === 'thumbnail') {
    await requireRole(request, service, ['admin', 'superadmin'])
    const id = videoId(requireString(body, 'videoUrl', 500))
    if (!id) throw new RequestError('That is not a YouTube video link.')
    const name = requireString(body, 'name', 300)
    const bytes = await downloadThumbnail(id)
    const path = `battle/${slugify(name)}-${Date.now()}.jpg`
    const { error } = await service.storage
      .from('images')
      .upload(path, bytes, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: true })
    if (error) throw error
    const { data } = service.storage.from('images').getPublicUrl(path)
    return json({ image: data.publicUrl })
  }

  if (action === 'stats') {
    await requireRole(request, service, ['admin', 'superadmin'])
    const parsed = statsIds(body.videoUrls)
    if ('error' in parsed) throw new RequestError(parsed.error)
    return json(await statsFor(parsed.ids, Deno.env.get('YOUTUBE_API_KEY'), fetch))
  }

  if (action === 'refresh') {
    const slug = requireString(body, 'battleSlug', 300)
    const token = bearer(request)
    const { data, error } = await service.rpc('claim_youtube_refresh', {
      p_slug: slug,
      p_ip: clientIp(request),
      p_trusted: looksLikeSecretKey(token) && (await isSecretKey(token)),
    })
    if (error) throw error
    const claim = data as RefreshClaim
    const refused = refusedClaim(claim)
    if (refused) return json(refused.body, refused.status)
    const first = videoId(claim.videoUrl ?? '')
    if (!first) return json({ success: false, message: 'This battle has no YouTube video' })
    const [details, hdThumbnail] = await Promise.all([detailsFor(first), hasHdThumbnail(first, fetch)])
    const video: Record<string, unknown> = {}
    if (details.publishedAt) video.youtube_published_at = details.publishedAt
    if (details.durationSeconds !== null) video.youtube_duration_seconds = details.durationSeconds
    if (hdThumbnail !== null) video.youtube_hd_thumbnail = hdThumbnail
    if (details.views === 0 && details.likes === 0) {
      if (Object.keys(video).length) await service.from('battles').update(video).eq('id', claim.id)
      return json({ success: false, message: 'YouTube did not return any counts' })
    }
    const countedAt = new Date().toISOString()
    const { error: saveError } = await service
      .from('battles')
      .update({
        youtube_views: details.views,
        youtube_likes: details.likes,
        youtube_stats_updated_at: countedAt,
        ...video,
      })
      .eq('id', claim.id)
    if (saveError) throw saveError
    return json({
      success: true,
      message: 'YouTube views updated successfully',
      views: details.views,
      likes: details.likes,
      countedAt,
    })
  }

  throw new RequestError('`action` must be thumbnail, stats or refresh.')
})
