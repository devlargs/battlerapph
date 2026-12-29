import { SocialLink } from '#/components/social/SocialLink'

interface OfficialLinksProps {
  source: {
    website: string | null
    facebook: string | null
    instagram: string | null
    twitter: string | null
    youtube?: string | null
    spotify?: string | null
  }
  owner: string
  className?: string
}

export function OfficialLinks({ source, owner, className = '' }: OfficialLinksProps) {
  const links = [
    { label: 'Website', href: source.website },
    { label: 'Facebook', href: source.facebook },
    { label: 'Instagram', href: source.instagram },
    { label: 'X', href: source.twitter },
    { label: 'YouTube', href: source.youtube },
    { label: 'Spotify', href: source.spotify },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href))

  if (links.length === 0) return null

  return (
    <ul className={`flex flex-wrap gap-x-5 ${className}`}>
      {links.map((link) => (
        <li key={link.label}>
          <SocialLink
            href={link.href}
            owner={owner}
            className="wiki inline-flex min-h-11 items-center whitespace-nowrap text-sm text-fg"
          >
            {link.label}
          </SocialLink>
        </li>
      ))}
    </ul>
  )
}
