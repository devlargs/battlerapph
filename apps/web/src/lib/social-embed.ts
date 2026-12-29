export type SocialEmbedShape = 'profile' | 'video' | 'website'

export interface SocialEmbed {
  network: string
  src: string
  shape: SocialEmbedShape
  framedOnlyWithFullCard?: boolean
}

export interface SocialView {
  network: string
  address: string
  embed: SocialEmbed | null
}

export const PROFILE_FRAME_WIDTH = 500

export const FRAMEABLE_WEBSITES = ['https://www.fliptop.com.ph', 'https://www.uprisingrecords.com.ph']

const NETWORK_NAMES: Record<string, string> = {
  'facebook.com': 'Facebook',
  'm.facebook.com': 'Facebook',
  'web.facebook.com': 'Facebook',
  'instagram.com': 'Instagram',
  'open.spotify.com': 'Spotify',
  'youtube.com': 'YouTube',
  'm.youtube.com': 'YouTube',
  'twitter.com': 'X',
  'mobile.twitter.com': 'X',
  'x.com': 'X',
}

const FACEBOOK_HOSTS = ['facebook.com', 'm.facebook.com', 'web.facebook.com']
const FACEBOOK_NON_PAGES = ['share', 'sharer', 'sharer.php', 'groups', 'watch', 'events', 'reel', 'login', 'story.php', 'photo.php']
const INSTAGRAM_NON_PROFILES = ['p', 'reel', 'reels', 'stories', 'explore', 'accounts']

function facebookPageAddress(url: URL, path: string[]): string | null {
  const [first, , peopleId] = path
  if (!first || FACEBOOK_NON_PAGES.includes(first.toLowerCase())) return null
  if (first === 'profile.php') {
    const id = url.searchParams.get('id')
    return id && /^\d+$/.test(id) ? `https://www.facebook.com/profile.php?id=${id}` : null
  }
  if (first === 'people') {
    return /^\d+$/.test(peopleId ?? '') ? `https://www.facebook.com/profile.php?id=${peopleId}` : null
  }
  return `https://www.facebook.com/${path.join('/')}`
}

function facebookEmbed(url: URL, path: string[], frameWidth: number): SocialEmbed | null {
  const page = facebookPageAddress(url, path)
  if (!page) return null
  const query = new URLSearchParams({
    href: page,
    tabs: 'timeline',
    width: String(frameWidth),
    height: '640',
    adapt_container_width: 'true',
  })
  return {
    network: 'Facebook',
    src: `https://www.facebook.com/plugins/page.php?${query}`,
    shape: 'profile',
    framedOnlyWithFullCard: true,
  }
}

export function isFullFacebookCard(html: string): boolean {
  return /"PagePluginV\d/.test(html)
}

function instagramEmbed(path: string[]): SocialEmbed | null {
  const [name] = path
  if (path.length !== 1 || !/^[\w.]+$/.test(name) || INSTAGRAM_NON_PROFILES.includes(name)) return null
  return { network: 'Instagram', src: `https://www.instagram.com/${name}/embed/`, shape: 'profile' }
}

function spotifyEmbed(path: string[]): SocialEmbed | null {
  const [kind, id] = path[0]?.startsWith('intl-') ? path.slice(1) : path
  if (kind !== 'artist' || !/^[A-Za-z0-9]{22}$/.test(id ?? '')) return null
  return { network: 'Spotify', src: `https://open.spotify.com/embed/artist/${id}`, shape: 'profile' }
}

function youtubeEmbed(path: string[]): SocialEmbed | null {
  const [kind, id = ''] = path
  if (kind === 'channel' && /^UC[\w-]{22}$/.test(id)) {
    const src = `https://www.youtube-nocookie.com/embed/videoseries?list=UU${id.slice(2)}`
    return { network: 'YouTube', src, shape: 'video' }
  }
  if (kind === 'user' && /^\w+$/.test(id)) {
    const src = `https://www.youtube-nocookie.com/embed?listType=user_uploads&list=${id}`
    return { network: 'YouTube', src, shape: 'video' }
  }
  return null
}

function websiteEmbed(url: URL, host: string): SocialEmbed | null {
  const origin = `https://www.${host}`
  if (!FRAMEABLE_WEBSITES.includes(origin)) return null
  return { network: host, src: `${origin}${url.pathname}${url.search}${url.hash}`, shape: 'website' }
}

function parseWebAddress(address: string): URL | null {
  try {
    const url = new URL(address.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

function embedFor(url: URL, host: string, path: string[], frameWidth: number): SocialEmbed | null {
  if (FACEBOOK_HOSTS.includes(host)) return facebookEmbed(url, path, frameWidth)
  if (host === 'instagram.com') return instagramEmbed(path)
  if (host === 'open.spotify.com') return spotifyEmbed(path)
  if (host === 'youtube.com' || host === 'm.youtube.com') return youtubeEmbed(path)
  return websiteEmbed(url, host)
}

function shownAddress(url: URL, host: string, path: string[]): string {
  const address = [host, ...path].join('/')
  const id = url.searchParams.get('id')
  return path[0] === 'profile.php' && id ? `${address}?id=${id}` : address
}

export function socialView(address: string, frameWidth = PROFILE_FRAME_WIDTH): SocialView | null {
  const url = parseWebAddress(address)
  if (!url) return null
  const host = url.hostname.replace(/^www\./, '')
  const path = url.pathname.split('/').filter(Boolean)
  return {
    network: NETWORK_NAMES[host] ?? host,
    address: shownAddress(url, host, path),
    embed: embedFor(url, host, path, frameWidth),
  }
}
