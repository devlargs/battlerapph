const EMBEDDABLE = /^https?:\/\/(www\.|m\.)?youtube\.com\/(channel\/UC[\w-]{22}|user\/\w+)\/?([?#]|$)/
const YOUTUBE = /^https?:\/\/(www\.|m\.)?youtube\.com\/./
const CANONICAL = /<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/

export function needsChannelAddress(address) {
  const link = address?.trim() ?? ''
  return YOUTUBE.test(link) && !EMBEDDABLE.test(link)
}

export function channelIdFromPage(html) {
  return html.match(CANONICAL)?.[1] ?? null
}

export function hasVideos(playlistHtml) {
  return /"videoId":"[\w-]{11}"/.test(playlistHtml)
}
