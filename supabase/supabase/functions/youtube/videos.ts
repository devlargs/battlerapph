// Pure YouTube helpers with no imports, so tools/src/function-checks can run
// them under Node (issue #18). The fetch function is passed in.

const VIDEO_ID = /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/

// YouTube's videos.list takes at most 50 ids per call.
export const IDS_PER_CALL = 50
// Most links one `stats` request may send (at most 2 quota units).
export const MAX_STATS_URLS = 100

export function videoId(url: string): string | null {
  return url.match(VIDEO_ID)?.[1] ?? null
}

export function chunk<T>(items: T[], size: number): T[][] {
  const groups: T[][] = []
  for (let i = 0; i < items.length; i += size) groups.push(items.slice(i, i + size))
  return groups
}

// The distinct video ids in a `videoUrls` value, or an error message when
// it has more than MAX_STATS_URLS links.
export function statsIds(value: unknown): { ids: string[] } | { error: string } {
  const urls = Array.isArray(value) ? value.filter((url): url is string => typeof url === 'string') : []
  if (urls.length > MAX_STATS_URLS) return { error: `\`videoUrls\` can have at most ${MAX_STATS_URLS} links.` }
  return { ids: [...new Set(urls.map(videoId).filter((id): id is string => Boolean(id)))] }
}

type Fetch = (url: string) => Promise<Response>

// Summed views/likes, one videos.list call per 50 ids. A failed call counts
// as zero.
export async function statsFor(ids: string[], key: string | undefined, fetcher: Fetch): Promise<{ views: number; likes: number }> {
  let views = 0
  let likes = 0
  if (!key) return { views, likes }
  for (const group of chunk(ids, IDS_PER_CALL)) {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${group.join(',')}&key=${key}`
    try {
      const response = await fetcher(url)
      if (!response.ok) continue
      const data = await response.json()
      for (const item of data.items ?? []) {
        views += Number(item.statistics?.viewCount ?? 0)
        likes += Number(item.statistics?.likeCount ?? 0)
      }
    } catch {
      // count this group as zero
    }
  }
  return { views, likes }
}

// "PT1H2M3S" / "P1DT2M" -> seconds; null for anything else (live streams
// report "P0D").
export function isoDurationSeconds(value: unknown): number | null {
  if (typeof value !== 'string') return null
  const match = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/)
  if (!match) return null
  const [, d, h, m, s] = match.map((part) => Number(part ?? 0))
  const total = d * 86400 + h * 3600 + m * 60 + s
  return total > 0 ? total : null
}

export type VideoDetails = { views: number; likes: number; publishedAt: string | null; durationSeconds: number | null }

// The counts, publish time and duration of up to 50 videos by id, in one
// videos.list call (1 quota unit). A video YouTube does not return is absent;
// a failed call returns none.
export async function detailsFor(ids: string[], key: string | undefined, fetcher: Fetch): Promise<Map<string, VideoDetails>> {
  const details = new Map<string, VideoDetails>()
  if (!key || ids.length === 0) return details
  const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet,contentDetails&id=${ids.join(',')}&key=${key}`
  try {
    const response = await fetcher(url)
    if (!response.ok) return details
    for (const item of (await response.json()).items ?? []) {
      const published = typeof item.snippet?.publishedAt === 'string' ? new Date(item.snippet.publishedAt) : null
      details.set(item.id, {
        views: Number(item.statistics?.viewCount ?? 0),
        likes: Number(item.statistics?.likeCount ?? 0),
        publishedAt: published && !Number.isNaN(published.getTime()) ? published.toISOString() : null,
        durationSeconds: isoDurationSeconds(item.contentDetails?.duration),
      })
    }
  } catch {
    // counted as nothing returned
  }
  return details
}

export type RecountBattle = { id: string; videoUrl: string; checkThumbnail: boolean }
export type RecountRow = VideoDetails & { id: string; videoUrl: string; hdThumbnail: boolean | null }

// What to store for one group of at most 50 battles. A battle YouTube returns
// no counts for is left out, so it keeps what it has.
export async function recountRows(
  battles: RecountBattle[],
  key: string | undefined,
  fetcher: Fetch,
  hdThumbnail: (id: string) => Promise<boolean | null>,
): Promise<RecountRow[]> {
  const ids = [...new Set(battles.map((battle) => videoId(battle.videoUrl)).filter((id): id is string => Boolean(id)))]
  const details = await detailsFor(ids, key, fetcher)
  const rows = await Promise.all(
    battles.map(async (battle) => {
      const id = videoId(battle.videoUrl)
      const found = id ? details.get(id) : undefined
      if (!id || !found || (found.views === 0 && found.likes === 0)) return null
      return {
        id: battle.id,
        videoUrl: battle.videoUrl,
        ...found,
        hdThumbnail: battle.checkThumbnail ? await hdThumbnail(id) : null,
      }
    }),
  )
  return rows.filter((row): row is RecountRow => row !== null)
}

// Whether the video has a 1280x720 thumbnail; null when YouTube's picture
// server gives no clear answer.
export async function hasHdThumbnail(id: string, fetcher: (url: string, init: { method: string }) => Promise<Response>): Promise<boolean | null> {
  try {
    const response = await fetcher(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, { method: 'HEAD' })
    if (response.ok) return true
    return response.status === 404 ? false : null
  } catch {
    return null
  }
}

// Whether a bearer token has the shape of a secret key: sb_secret_… or a JWT
// claiming the service_role. Nothing is proven here; it only keeps ordinary
// visitors from costing an Auth API call each.
export function looksLikeSecretKey(token: string): boolean {
  if (token.startsWith('sb_secret_')) return true
  const payload = token.split('.')[1]
  if (!payload) return false
  try {
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'
  } catch {
    return false
  }
}

export type RefreshClaim = {
  status: 'claimed' | 'fresh' | 'limited' | 'no_video' | 'not_found'
  id?: string
  videoUrl?: string
  views?: number
  likes?: number
  countedAt?: string | null
}

// The answer for a claim that does not lead to a YouTube call; null when the
// caller may go on.
export function refusedClaim(claim: RefreshClaim): { status: number; body: Record<string, unknown> } | null {
  switch (claim.status) {
    case 'claimed':
      return null
    case 'fresh':
      return {
        status: 200,
        body: {
          success: false,
          message: 'YouTube views were updated less than 24 hours ago',
          views: claim.views,
          likes: claim.likes,
          countedAt: claim.countedAt,
        },
      }
    case 'no_video':
      return { status: 200, body: { success: false, message: 'This battle has no YouTube video' } }
    case 'not_found':
      return { status: 404, body: { error: 'Battle not found.' } }
    default:
      return { status: 429, body: { error: 'Too many refreshes. Please try again later.' } }
  }
}
