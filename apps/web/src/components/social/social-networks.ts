import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react'
import type { EmceeSocials } from '@battlerapph/data'
import { SpotifyIcon } from './SpotifyIcon'

const SOCIAL_NETWORKS = [
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'twitter', label: 'Twitter', Icon: Twitter },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'spotify', label: 'Spotify', Icon: SpotifyIcon },
] as const

export function heldSocialLinks(socials: EmceeSocials | null | undefined) {
  return SOCIAL_NETWORKS.flatMap((network) => {
    const href = socials?.[network.key]?.trim()
    return href ? [{ ...network, href }] : []
  })
}
