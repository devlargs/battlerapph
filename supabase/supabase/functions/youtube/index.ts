// YouTube work the browser cannot do with the API key hidden: importing a
// battle's thumbnail into Storage, totalling view/like counts, and a
// once-a-day refresh of a battle's counts (which also records the
// first video's publish time, duration and whether it has a 1280x720
// thumbnail, for the page's structured data and share image).
//
// thumbnail / stats: admins only (re-checked against profiles.role).
// playlist: admins only; a playlist's title and videos, nothing is stored.
// refresh: anyone. The caller only names a battle; claim_youtube_refresh()
// decides whether YouTube is asked (once a day per battle, 30 an hour per
// address, 2,000 a day in all; the secret key skips the last two).
// recount: only the daily schedule, which names a one-time run it logged
// (start_youtube_recount()); recounts every battle that has a video.
// featured: only the project's secret key (a GitHub workflow, every 30
// minutes); recounts the battle featured this month.
// uploads: only the project's secret key (the hourly GitHub workflow); stores
// new battles found on the watched channels in youtube_uploads.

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
import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import {
  chunk,
  detailsFor,
  hasHdThumbnail,
  IDS_PER_CALL,
  looksLikeSecretKey,
  recountRows,
  refusedClaim,
  statsFor,
  statsIds,
  videoId,
  type RecountBattle,
  type RefreshClaim,
} from './videos.ts'
import { readPlaylist } from './playlist.ts'
import { battleUploads, WATCHED_CHANNELS } from './uploads.ts'

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'battle'
}

const youtubeFetch = (url: string) => fetch(url, { signal: AbortSignal.timeout(8000) })

// Recounts `battles` 50 at a time, three groups at once, saving each group on
// its own so one failure loses only that group. Returns how many were stored.
async function recount(service: SupabaseClient, battles: RecountBattle[]): Promise<number> {
  const key = Deno.env.get('YOUTUBE_API_KEY')
  const groups = chunk(battles, IDS_PER_CALL)
  let counted = 0
  const work = async () => {
    for (let group = groups.shift(); group; group = groups.shift()) {
      const rows = await recountRows(group, key, youtubeFetch, (id) => hasHdThumbnail(id, fetch))
      if (!rows.length) continue
      const { data, error } = await service.rpc('save_youtube_recount', { p_counts: rows })
      if (error) console.error('save_youtube_recount', error)
      else counted += data as number
    }
  }
  await Promise.all([work(), work(), work()])
  return counted
}

async function requireSecretKey(request: Request): Promise<void> {
  const token = bearer(request)
  if (!looksLikeSecretKey(token) || !(await isSecretKey(token))) {
    throw new RequestError('You do not have permission to do that.', 403)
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

  if (action === 'playlist') {
    await requireRole(request, service, ['admin', 'superadmin'])
    const id = requireString(body, 'playlistId', 100)
    if (!/^[\w-]+$/.test(id)) throw new RequestError('That is not a YouTube playlist.')
    const result = await readPlaylist(id, Deno.env.get('YOUTUBE_API_KEY'), youtubeFetch)
    if ('error' in result) throw new RequestError(result.error, result.status)
    return json(result)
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
    const [found, hdThumbnail] = await Promise.all([
      detailsFor([first], Deno.env.get('YOUTUBE_API_KEY'), youtubeFetch),
      hasHdThumbnail(first, fetch),
    ])
    const details = found.get(first) ?? { views: 0, likes: 0, publishedAt: null, durationSeconds: null }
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

  if (action === 'recount') {
    const run = requireString(body, 'run', 36)
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(run)) throw new RequestError('Unknown run.', 403)
    const { data, error } = await service.rpc('claim_youtube_recount', { p_run: run })
    if (error) throw error
    if (!data) throw new RequestError('Unknown run.', 403)
    const counted = await recount(service, data as RecountBattle[])
    const { error: logError } = await service
      .from('youtube_recounts')
      .update({ finished_at: new Date().toISOString(), counted })
      .eq('id', run)
    if (logError) throw logError
    return json({ success: true, counted })
  }

  if (action === 'featured') {
    await requireSecretKey(request)
    const { data: featured, error } = await service.rpc('web_featured_battle')
    if (error) throw error
    const id = featured?.battle?._id as string | undefined
    if (!id) return json({ success: true, message: 'No battle is featured this month', counted: 0 })
    const { data: battle, error: battleError } = await service
      .from('battles')
      .select('youtube_video_urls, youtube_hd_thumbnail')
      .eq('id', id)
      .single()
    if (battleError) throw battleError
    const videoUrl = battle.youtube_video_urls?.[0] as string | undefined
    if (!videoUrl) return json({ success: true, message: 'The featured battle has no video yet', counted: 0 })
    const counted = await recount(service, [{ id, videoUrl, checkThumbnail: battle.youtube_hd_thumbnail === null }])
    if (!counted) throw new RequestError("Could not recount the featured battle's video.", 502)
    return json({ success: true, counted })
  }

  if (action === 'uploads') {
    await requireSecretKey(request)
    const added: string[] = []
    const failed: string[] = []
    // One channel's failure does not keep the others from being stored.
    for (const channel of WATCHED_CHANNELS) {
      try {
        const rows = await battleUploads(channel, Deno.env.get('YOUTUBE_API_KEY'), youtubeFetch)
        if (!rows.length) continue
        const { data, error } = await service
          .from('youtube_uploads')
          .upsert(rows, { onConflict: 'youtube_id', ignoreDuplicates: true })
          .select('title')
        if (error) throw error
        added.push(...data.map((row) => row.title as string))
      } catch (error) {
        console.error('uploads', channel.name, error)
        failed.push(channel.name)
      }
    }
    if (failed.length) return json({ error: `Could not check ${failed.join(' and ')}.`, added }, 502)
    return json({ success: true, added })
  }

  throw new RequestError('`action` must be thumbnail, stats, playlist, refresh, recount, featured or uploads.')
})
