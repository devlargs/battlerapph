import { Fragment } from 'react'
import { Link } from '@tanstack/react-router'
import type { LocationEvent, LocationStats } from '@battlerapph/data'

import { longDate, plural } from '#/lib/seo/page-snippets'
import { venueSummary } from '#/lib/venue-summary'

const PROSE_LINK =
  'text-fg underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-fg-muted'

function EventLink({ event }: { event: Pick<LocationEvent, '_id' | 'name' | 'slug' | 'date'> }) {
  const date = longDate(event.date)
  return (
    <>
      <Link to="/events/$eventId" params={{ eventId: event.slug ?? event._id }} className={PROSE_LINK}>
        {event.name}
      </Link>
      {date ? ` (${date})` : null}
    </>
  )
}

export function VenueSummary({
  name,
  events,
  stats,
}: {
  name: string
  events: LocationEvent[]
  stats: LocationStats | null
}) {
  const summary = venueSummary(events, stats)
  if (!summary) return null
  const { counts, firstEvent, latestEvent, emcees, hasRegulars } = summary

  return (
    <p className="mb-6 max-w-[65ch] text-base leading-relaxed text-fg-muted">
      {`${name} has held ${counts}.`}
      {firstEvent ? (
        <>
          {' First event: '}
          <EventLink event={firstEvent} />.
        </>
      ) : null}
      {latestEvent ? (
        <>
          {firstEvent ? ' Latest: ' : ' The event: '}
          <EventLink event={latestEvent} />.
        </>
      ) : null}
      {emcees.length ? (
        <>
          {hasRegulars ? ' Most appearances: ' : ' Emcees who battled here include '}
          {emcees.map((emcee, index) => (
            <Fragment key={emcee._id}>
              {index === 0 ? null : index === emcees.length - 1 ? ' and ' : ', '}
              <Link
                to="/emcees/$emceeId"
                params={{ emceeId: emcee.slug ?? emcee._id }}
                className={PROSE_LINK}
              >
                {emcee.alias}
              </Link>
              {hasRegulars ? ` (${plural(emcee.battleCount, 'battle')})` : null}
            </Fragment>
          ))}
          .
        </>
      ) : null}
    </p>
  )
}
