// Finding battle uploads on the watched channels. No imports, so
// tools/src/function-checks can run this under Node; fetch is passed in.

export type Channel = { id: string; name: string }

export const WATCHED_CHANNELS: Channel[] = [
  { id: 'UCBdHwFIE4AJWSa3Wxdu7bAQ', name: 'FlipTop' }, // @fliptopbattles
  { id: 'UCe-t5kODRLIFwgU9mmor-LQ', name: 'Motus Battle' }, // @motusbattle
]

export type UploadRow = {
  youtube_id: string
  channel_id: string
  channel_name: string
  title: string
  published_at: string
  thumbnail_url: string | null
}

// "vs" or "vs." as a word of its own.
export function isBattleTitle(title: string): boolean {
  return /(^|\s)vs\.?(?=\s|$)/i.test(title)
}

// The battles among a channel's 50 latest uploads, in one playlistItems.list
// call (1 quota unit). Throws when YouTube gives no usable answer, so a broken
// one never looks like "no uploads". The message never holds the API key.
export async function battleUploads(
  channel: Channel,
  key: string | undefined,
  fetcher: (url: string) => Promise<Response>,
): Promise<UploadRow[]> {
  if (!key) throw new Error('YOUTUBE_API_KEY is not set')
  // A channel's uploads playlist is its id with UU in place of UC.
  const playlist = channel.id.replace(/^UC/, 'UU')
  const response = await fetcher(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${playlist}&key=${key}`,
  )
  if (!response.ok) throw new Error(`YouTube answered ${response.status}`)
  const { items } = await response.json()
  if (!Array.isArray(items)) throw new Error('YouTube answered without a list of uploads')
  return items.flatMap((item) => {
    const youtubeId = item.contentDetails?.videoId
    const title = item.snippet?.title
    const publishedAt = item.contentDetails?.videoPublishedAt ?? item.snippet?.publishedAt
    if (!youtubeId || !publishedAt || typeof title !== 'string' || !isBattleTitle(title)) return []
    return [
      {
        youtube_id: youtubeId,
        channel_id: channel.id,
        channel_name: channel.name,
        title,
        published_at: publishedAt,
        thumbnail_url: item.snippet.thumbnails?.medium?.url ?? null,
      },
    ]
  })
}
