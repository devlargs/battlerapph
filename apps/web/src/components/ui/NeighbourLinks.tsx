import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export type Neighbour = {
  path: string
  name: string
  detail?: ReactNode
}

function NeighbourLink({
  neighbour,
  label,
  isNext,
}: {
  neighbour: Neighbour
  label: string
  isNext: boolean
}) {
  const Arrow = isNext ? ArrowRight : ArrowLeft

  return (
    <Link
      to={neighbour.path}
      className={`group flex min-w-0 items-center gap-3 py-4 text-fg transition-colors duration-[--dur-fast] ease-out hover:text-accent active:translate-y-px ${
        isNext ? 'sm:col-start-2 sm:flex-row-reverse sm:text-right' : ''
      }`}
    >
      <Arrow className="h-5 w-5 shrink-0 text-fg-subtle group-hover:text-accent" aria-hidden="true" />
      <span className="min-w-0">
        <span className="label block">{label}</span>{' '}
        <span className="mt-1 block font-display text-lg font-bold uppercase leading-tight [overflow-wrap:anywhere]">
          {neighbour.name}
        </span>
        {neighbour.detail ? (
          <>
            {' '}
            <span className="tnum mt-1 block text-sm text-fg-muted">{neighbour.detail}</span>
          </>
        ) : null}
      </span>
    </Link>
  )
}

export default function NeighbourLinks({
  kind,
  previous,
  next,
}: {
  kind: string
  previous: Neighbour | null
  next: Neighbour | null
}) {
  if (!previous && !next) return null

  return (
    <nav
      aria-label={`Previous and next ${kind}`}
      className="mt-8 grid border-y border-line max-sm:divide-y max-sm:divide-line sm:grid-cols-2 sm:gap-x-10"
    >
      {previous ? <NeighbourLink neighbour={previous} label={`Previous ${kind}`} isNext={false} /> : null}
      {next ? <NeighbourLink neighbour={next} label={`Next ${kind}`} isNext /> : null}
    </nav>
  )
}
