// Reading a playlist for the admin's "Add from video playlist". No imports, so
// tools/src/function-checks can run this under Node; fetch is passed in.

// Most videos read from one playlist (4 calls of 50, 1 quota unit each).
export const MAX_PLAYLIST_VIDEOS = 200

export type PlaylistVideo = { id: string; title: string }
export type Playlist = { title: string; videos: PlaylistVideo[] }

const API = 'https://www.googleapis.com/youtube/v3'

// A playlist's title and videos in order, or why it cannot be read. Throws when
// YouTube gives no usable answer; the message never holds the API key.
export async function readPlaylist(
  id: string,
  key: string | undefined,
  fetcher: (url: string) => Promise<Response>,
): Promise<Playlist | { error: string; status: number }> {
  if (!key) throw new Error('YOUTUBE_API_KEY is not set')
  const missing = { error: 'That playlist is private or does not exist.', status: 404 }
  // Null when YouTube does not show the playlist.
  const ask = async (path: string) => {
    const response = await fetcher(`${API}/${path}&key=${key}`)
    if (response.status === 404) return null
    if (!response.ok) throw new Error(`YouTube answered ${response.status}`)
    const answer = await response.json()
    if (!Array.isArray(answer.items)) throw new Error('YouTube answered without a list')
    return answer
  }

  const about = await ask(`playlists?part=snippet,contentDetails&id=${id}`)
  const playlist = about?.items[0]
  if (!playlist) return missing
  if (playlist.contentDetails?.itemCount > MAX_PLAYLIST_VIDEOS) {
    return { error: `That playlist has more than ${MAX_PLAYLIST_VIDEOS} videos.`, status: 400 }
  }

  const videos: PlaylistVideo[] = []
  let page = ''
  do {
    const answer = await ask(`playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${id}${page}`)
    if (!answer) return missing
    for (const item of answer.items) {
      const videoId = item.contentDetails?.videoId
      if (videoId) videos.push({ id: videoId, title: item.snippet?.title ?? '' })
    }
    page = answer.nextPageToken ? `&pageToken=${encodeURIComponent(answer.nextPageToken)}` : ''
  } while (page && videos.length < MAX_PLAYLIST_VIDEOS)
  return { title: playlist.snippet?.title ?? '', videos }
}
