import type { EventNeighbour } from '@battlerapph/data'
import { EventDate } from '#/components/ui/EventDate'
import NeighbourLinks, { type Neighbour } from '#/components/ui/NeighbourLinks'
import { useEventNeighbours } from '#/hooks/use-event-neighbours'

const toNeighbour = (event: EventNeighbour | null | undefined): Neighbour | null =>
  event
    ? {
        path: `/events/${event.slug ?? event._id}`,
        name: event.name,
        detail: <EventDate value={event.date} />,
      }
    : null

export default function EventNeighbourLinks({ eventId }: { eventId: string }) {
  const neighbours = useEventNeighbours(eventId)
  return (
    <NeighbourLinks
      kind="event"
      previous={toNeighbour(neighbours?.previous)}
      next={toNeighbour(neighbours?.next)}
    />
  )
}
