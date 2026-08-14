import { Link } from '@tanstack/react-router'
import { Calendar, ImageIcon, MapPin } from 'lucide-react'

import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { useLocationDetail } from '#/hooks/use-locations'
import { formatLocationPlace } from '#/services/graphql/locations'
import { formatEventDate } from '#/services/meilisearch/events'
import { GraphQLError } from '#/utils/fetchGraphQL'

export default function LocationDetail({ locationId }: { locationId: string }) {
  const { location, events, isLoading, isEventsLoading, isError, error } =
    useLocationDetail(locationId)

  const errorMessage =
    error instanceof GraphQLError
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
          <LoadingGrid items={3} />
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
          className="label mt-5 inline-block border border-line-strong px-3 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
        >
          All venues
        </Link>
      </div>
    )
  }

  const place = formatLocationPlace(location)

  return (
    <div className="pb-16">
      {/* Identity block — artwork bleeds, name sits on the scrim */}
      <header className="keep-dark scrim relative isolate border-b border-line-strong">
        {location.imageSource ? (
          <div className="absolute inset-0 -z-10" aria-hidden="true">
            <img
              src={location.imageSource}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="hatch absolute inset-0 -z-10 bg-bg-inset" aria-hidden="true" />
        )}

        <div className="shell relative z-10 py-12 sm:py-16">
          <Link
            to="/locations"
            className="label text-accent transition-colors hover:text-accent-hover"
          >
            ← Venues
          </Link>

          <h1 className="mt-4 font-display text-display-s text-fg">
            {location.name}
          </h1>

          {place ? (
            <p className="label mt-4 flex items-center gap-2 text-fg-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {place}
            </p>
          ) : null}

          {location.address ? (
            <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
              {location.address}
            </p>
          ) : null}
        </div>
      </header>

      <div className="shell pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="min-w-0">
            <div className="section-head">
              <h2>Events held here</h2>
              <span className="tnum text-2xs uppercase tracking-label text-fg-subtle">
                {isEventsLoading ? '—' : `${events.length} total`}
              </span>
            </div>

            {isEventsLoading ? (
              <LoadingGrid items={4} />
            ) : events.length === 0 ? (
              <EmptyState
                title="No events logged at this venue yet"
                hint="Events appear here once they are linked to this room."
              />
            ) : (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {events.map((event) => (
                  <li key={event._id} className="tile">
                    <div className="tile-art no-duo aspect-[16/9]">
                      {event.imageSource ? (
                        <img
                          src={event.imageSource}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon
                            className="h-5 w-5 text-fg-subtle"
                            aria-hidden="true"
                          />
                        </span>
                      )}
                      {event.league?.name ? (
                        <span className="tag absolute left-0 top-0 bg-accent text-accent-fg">
                          {event.league.name}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <h3 className="font-display text-lg text-fg">
                        <Link
                          to="/events/$eventId"
                          params={{ eventId: event.slug ?? event._id }}
                          className="after:absolute after:inset-0 after:content-['']"
                        >
                          {event.name}
                        </Link>
                      </h3>
                      <span className="tnum flex items-center gap-1.5 text-2xs uppercase tracking-label text-fg-subtle">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatEventDate(event.date)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="min-w-0">
            {location.googleEmbedUrl ? (
              <>
                <div className="section-head">
                  <h2>On the map</h2>
                </div>
                <div className="aspect-square w-full overflow-hidden border border-line bg-bg-inset">
                  <iframe
                    src={location.googleEmbedUrl}
                    title={`Map of ${location.name}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                </div>
              </>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  )
}
