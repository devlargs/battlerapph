// YouTube work the browser cannot do with the API key hidden: importing a
// battle's thumbnail into Storage, totalling view/like counts, and the
// website's once-a-day refresh of a battle's counts.
//
// thumbnail / stats: admins only (re-checked against profiles.role).
// refresh: anyone; the 24-hour limit is enforced by the conditional update.

import {
  json,
  readBody,
  RequestError,
  requireRole,
  requireString,
  serve,
  serviceClient,
} from '../_shared/http.ts'

const VIDEO_ID = /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/

function videoId(url: string): string | null {
  return url.match(VIDEO_ID)?.[1] ?? null
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'battle'
}

async function statsFor(ids: string[]): Promise<{ views: number; likes: number }> {
  const key = Deno.env.get('YOUTUBE_API_KEY')
  if (!key || ids.length === 0) return { views: 0, likes: 0 }
  const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${ids.join(',')}&key=${key}`
  try {
    const response = await fetch(url)
    if (!response.ok) return { views: 0, likes: 0 }
    const data = await response.json()
    let views = 0
    let likes = 0
    for (const item of data.items ?? []) {
      views += Number(item.statistics?.viewCount ?? 0)
      likes += Number(item.statistics?.likeCount ?? 0)
    }
    return { views, likes }
  } catch {
    return { views: 0, likes: 0 }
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
    const { error } = await service.storage.from('images').upload(path, bytes, { contentType: 'image/jpeg', upsert: true })
    if (error) throw error
    const { data } = service.storage.from('images').getPublicUrl(path)
    return json({ image: data.publicUrl, imageBlurHash: null })
  }

  if (action === 'stats') {
    await requireRole(request, service, ['admin', 'superadmin'])
    const urls = Array.isArray(body.videoUrls) ? body.videoUrls.filter((url): url is string => typeof url === 'string') : []
    const ids = [...new Set(urls.map(videoId).filter((id): id is string => Boolean(id)))]
    return json(await statsFor(ids))
  }

  if (action === 'refresh') {
    const slug = requireString(body, 'battleSlug', 300)
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { data: claimed, error } = await service
      .from('battles')
      .update({ youtube_stats_updated_at: new Date().toISOString() })
      .eq('slug', slug)
      .or(`youtube_stats_updated_at.is.null,youtube_stats_updated_at.lt.${dayAgo}`)
      .select('id, youtube_video_urls')
      .maybeSingle()
    if (error) throw error
    if (!claimed) {
      const { data: exists } = await service.from('battles').select('id').eq('slug', slug).maybeSingle()
      if (!exists) throw new RequestError('Battle not found.', 404)
      return json({ success: false, message: 'YouTube views were updated less than 24 hours ago' })
    }
    const first = videoId(claimed.youtube_video_urls?.[0] ?? '')
    if (!first) return json({ success: false, message: 'This battle has no YouTube video' })
    const stats = await statsFor([first])
    if (stats.views === 0 && stats.likes === 0) {
      return json({ success: false, message: 'YouTube did not return any counts' })
    }
    await service.from('battles').update({ youtube_views: stats.views, youtube_likes: stats.likes }).eq('id', claimed.id)
    return json({ success: true, message: 'YouTube views updated successfully' })
  }

  throw new RequestError('`action` must be thumbnail, stats or refresh.')
})
