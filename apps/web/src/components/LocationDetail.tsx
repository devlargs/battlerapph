import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, MapPin, PenLine } from 'lucide-react'

import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { useLocationDetail } from '#/hooks/use-locations'
import { DataError, formatLocationPlace } from '@battlerapph/data'
import { SuggestFactsCorrectionDialog } from '#/components/battle/SuggestFactsCorrectionDialog'
import { LOCATIONS_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import { locationFactChoices } from '#/lib/location-facts'
import { venueMap } from '#/lib/venue-map'
import { pictureSrcSet } from '#/lib/picture-src-set'
import { VenueMapPanel } from '#/components/location/VenueMapPanel'
import { VenueSummary } from '#/components/location/VenueSummary'
import LeagueLink from '#/components/ui/LeagueLink'
import { EventDate } from '#/components/ui/EventDate'
import { LastUpdatedBy } from '#/components/ui/LastUpdatedBy'
import { Img } from '#/components/ui/Img'

function dateParts(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const part = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', ...options })
  return {
    day: part({ day: '2-digit' }),
    month: part({ month: 'short' }),
    year: part({ year: 'numeric' }),
  }
}

export default function LocationDetail({ locationId }: { locationId: string }) {
  const {
    location,
    events,
    stats,
    isLoading,
    isEventsLoading,
    isEventsError,
    retryEvents,
    isError,
    error,
  } = useLocationDetail(locationId)
  const isEventCountUnknown = isEventsLoading || isEventsError
  const [isCorrecting, setIsCorrecting] = useState(false)

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load this venue'

  if (isLoading) {
    return (
      <div className="shell py-10">
        <div className="h-3 w-24 animate-pulse bg-surface-2" />
        <div className="mt-4 h-12 w-2/3 animate-pulse bg-surface-2" />
        <div className="mt-8">
          <LoadingRows rows={5} height="h-16" />
        </div>
      </div>
    )
  }

  if (isError || !location) {
    return (
      <div className="shell py-10">
        <ErrorState
          title="Venue not found"
          message={isError ? errorMessage : 'This venue is not in the archive.'}
        />
        <Link
          to="/locations"
          search={LOCATIONS_SEARCH_DEFAULTS}
          className="mt-5 inline-flex min-h-11 items-center whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:bg-fg hover:text-fg-inverse"
        >
          All venues
        </Link>
      </div>
    )
  }

  const place = formatLocationPlace(location)
  const { embedUrl, linkUrl } = venueMap(location)
  const hasMap = Boolean(embedUrl || linkUrl)

  return (
    <div className="pb-16">
      <header className="border-b-[3px] border-fg">
        <div className="shell pb-8 pt-4 sm:pb-10">
          <Link
            to="/locations"
            search={LOCATIONS_SEARCH_DEFAULTS}
            className="label inline-flex min-h-11 items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All venues
          </Link>

          <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_20rem] md:items-end">
            <div className="min-w-0">
              {location.region ? <p className="strap">{location.region}</p> : null}
              <h1 className="mt-3 font-display text-display-s uppercase text-fg">
                {location.name}
              </h1>
              {place ? (
                <p className="mt-3 flex items-center gap-2 text-base text-fg-muted">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {place}
                </p>
              ) : null}
              {location.address ? (
                <p className="mt-2 max-w-measure text-sm leading-normal text-fg-subtle">
                  {location.address}
                </p>
              ) : null}

              <button
                type="button"
                onClick={() => setIsCorrecting(true)}
                className="mt-5 inline-flex min-h-11 items-center gap-2 whitespace-nowrap border border-line-strong px-3 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                Suggest a correction
              </button>
            </div>

            {location.imageSource ? (
              <div className="aspect-[16/10] w-full overflow-hidden border border-line bg-bg-inset">
                <Img src={location.imageSource} srcSet={pictureSrcSet(location.cardImage, location.imageSource)} sizes="(min-width: 768px) 20rem, 100vw" alt={location.name} width={480} height={300} priority className="h-full w-full object-cover" />
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {isCorrecting ? (
        <SuggestFactsCorrectionDialog
          page="location"
          pageId={location._id}
          choices={locationFactChoices(location, isEventCountUnknown ? null : events.length)}
          onClose={() => setIsCorrecting(false)}
        />
      ) : null}

      <div className="shell pt-10">
        <div className={hasMap ? 'grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : undefined}>
          <section className="min-w-0">
            <div className="section-head">
              <h2>Events held here</h2>
              <span className="label">
                {isEventCountUnknown ? '-' : `${events.length} total`}
              </span>
            </div>

            <VenueSummary name={location.name} events={events} stats={stats} />

            {isEventsLoading ? (
              <LoadingRows rows={5} height="h-16" />
            ) : isEventsError ? (
              <ErrorState
                title="Could not load the events"
                message="The archive is having trouble right now. Give it a moment and try again."
                onRetry={retryEvents}
              />
            ) : events.length === 0 ? (
              <EmptyState
                title="No events logged at this venue yet"
                hint="Events appear here once they are linked to this room."
              />
            ) : (
              <ul className="rows border-b border-line">
                {events.map((event) => {
                  const parts = event.date ? dateParts(event.date) : null
                  return (
                    <li
                      key={event._id}
                      className="fixture grid-cols-[3.5rem_minmax(0,1fr)] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]"
                    >
                      <div className="border-r border-line pr-3">
                        {parts ? (
                          <EventDate value={event.date} className="flex flex-col items-start">
                            <span className="score text-3xl text-fg">{parts.day}</span>
                            <span className="label mt-1 whitespace-nowrap">
                              {parts.month} {parts.year}
                            </span>
                          </EventDate>
                        ) : (
                          <span className="label">TBA</span>
                        )}
                      </div>
                      <h3 className="min-w-0 font-display text-xl font-bold uppercase leading-tight text-fg">
                        <Link
                          to="/events/$eventId"
                          params={{ eventId: event.slug ?? event._id }}
                          className="stretched hover:text-accent"
                        >
                          {event.name}
                        </Link>
                      </h3>
                      {event.league?.name ? (
                        <LeagueLink
                          id={event.league._id}
                          slug={event.league.slug}
                          name={event.league.name}
                          className="over-stretched strap transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg col-start-2 justify-self-start sm:col-start-auto"
                        />
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {hasMap ? (
            <aside className="min-w-0">
              <VenueMapPanel location={location} />
            </aside>
          ) : null}
        </div>
      </div>
      <LastUpdatedBy recordId={location._id} />
    </div>
  )
}
