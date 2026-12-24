import type { EventDetail } from '@battlerapph/data'
import { formatShortDate } from '@battlerapph/utils'

export type FactChoice = {
  label: string
  listed: string
}

const NOT_RECORDED = 'Not recorded'

/** The facts of an event page a fan can report as wrong, with what the page shows now. */
export function eventFactChoices(
  event: Pick<EventDetail, 'name' | 'date' | 'league' | 'location'>,
  poster: string | null | undefined,
  battleCount: number | null,
): FactChoice[] {
  const date = event.date ? formatShortDate(event.date) : ''
  return [
    { label: 'Event name', listed: event.name || NOT_RECORDED },
    { label: 'League', listed: event.league?.name || NOT_RECORDED },
    { label: 'Date', listed: date && date !== '-' ? date : NOT_RECORDED },
    { label: 'Venue', listed: event.location?.name || NOT_RECORDED },
    { label: 'Poster', listed: poster ? 'Shown' : 'No poster' },
    {
      label: 'Battles on the card',
      listed:
        battleCount === null
          ? 'Loading…'
          : battleCount === 0
            ? 'No battles logged yet'
            : `${battleCount} battle${battleCount === 1 ? '' : 's'}`,
    },
  ]
}
