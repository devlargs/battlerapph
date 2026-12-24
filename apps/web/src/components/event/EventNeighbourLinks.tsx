import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { EventNeighbour } from '@battlerapph/data'
import { EventDate } from '#/components/ui/EventDate'
import { useEventNeighbours } from '#/hooks/use-event-neighbours'

function NeighbourLink({ event, isNext }: { event: EventNeighbour; isNext: boolean }) {
  const Arrow = isNext ? ArrowRight : ArrowLeft

  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: event.slug ?? event._id }}
      className={`group flex min-w-0 items-center gap-3 py-4 text-fg transition-colors duration-[--dur-fast] ease-out hover:text-accent active:translate-y-px ${
        isNext ? 'sm:col-start-2 sm:flex-row-reverse sm:text-right' : ''
      }`}
    >
      <Arrow className="h-5 w-5 shrink-0 text-fg-subtle group-hover:text-accent" aria-hidden="true" />
      <span className="min-w-0">
        <span className="label block">{isNext ? 'Next event' : 'Previous event'}</span>{' '}
        <span className="mt-1 block font-display text-lg font-bold uppercase leading-tight [overflow-wrap:anywhere]">
          {event.name}
        </span>{' '}
        <span className="tnum mt-1 block text-sm text-fg-muted">
          <EventDate value={event.date} />
        </span>
      </span>
    </Link>
  )
}

export default function EventNeighbourLinks({ eventId }: { eventId: string }) {
  const neighbours = useEventNeighbours(eventId)
  if (!neighbours?.previous && !neighbours?.next) return null

  return (
    <nav
      aria-label="Previous and next event"
      className="mt-8 grid border-y border-line max-sm:divide-y max-sm:divide-line sm:grid-cols-2 sm:gap-x-10"
    >
      {neighbours.previous ? <NeighbourLink event={neighbours.previous} isNext={false} /> : null}
      {neighbours.next ? <NeighbourLink event={neighbours.next} isNext /> : null}
    </nav>
  )
}
