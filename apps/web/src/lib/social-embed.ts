export type SocialEmbedShape = 'profile' | 'video'

export interface SocialEmbed {
  network: string
  src: string
  shape: SocialEmbedShape
  mayShowNothing?: boolean
}

export const PROFILE_FRAME_WIDTH = 500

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
    mayShowNothing: true,
  }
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

export function socialEmbed(address: string, frameWidth = PROFILE_FRAME_WIDTH): SocialEmbed | null {
  let url: URL
  try {
    url = new URL(address.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.replace(/^www\./, '')
  const path = url.pathname.split('/').filter(Boolean)
  if (FACEBOOK_HOSTS.includes(host)) return facebookEmbed(url, path, frameWidth)
  if (host === 'instagram.com') return instagramEmbed(path)
  if (host === 'open.spotify.com') return spotifyEmbed(path)
  if (host === 'youtube.com' || host === 'm.youtube.com') return youtubeEmbed(path)
  return null
}
