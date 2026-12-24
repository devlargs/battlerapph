import { Link } from '@tanstack/react-router'

type LeagueLinkProps = {
  id?: string | null
  slug?: string | null
  name: string
  className?: string
  plainClassName?: string
}

export default function LeagueLink({
  id,
  slug,
  name,
  className,
  plainClassName = className,
}: LeagueLinkProps) {
  const handle = slug || id
  if (!handle) return <span className={plainClassName}>{name}</span>
  return (
    <Link to="/leagues/$leagueId" params={{ leagueId: handle }} className={className}>
      {name}
    </Link>
  )
}
