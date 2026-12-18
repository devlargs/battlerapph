/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from '@tanstack/react-router'
import { ArrowLeft, Eye, ImageIcon } from 'lucide-react'
import { useEventDetail } from '#/hooks/use-event-detail'
import { DataError, type EventBattleSummary, resolveEventImage } from '@battlerapph/data'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { formatShortDate, youtubeThumbnailUrl } from '@battlerapph/utils'

const EVENTS_LIST_SEARCH = {
  q: '',
  page: 1,
  sort: 'date_desc' as const,
  league: '',
}

interface EventDetailProps {
  eventId: string
}

function battleCardPath(battle: EventBattleSummary): string {
  return `/battles/${battle.slug ?? battle._id}`
}

function battleThumbnail(battle: EventBattleSummary): string | undefined {
  const ytId = battle.youtubeId ?? null
  return youtubeThumbnailUrl(ytId) ?? undefined
}

function EmceeLinks({ emcees }: { emcees: EventBattleSummary['emcees'] }) {
  if (emcees.length === 0) return null
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-sm text-fg-muted">
      {emcees.map((emcee, index) => (
        <span key={emcee._id} className="inline-flex items-baseline gap-x-1.5">
          {index > 0 ? <span className="label">vs</span> : null}
          <Link
            to="/emcees/$emceeId"
            params={{ emceeId: emcee._id }}
            className="over-stretched wiki"
          >
            {emcee.alias}
          </Link>
        </span>
      ))}
    </p>
  )
}

function BackLink() {
  return (
    <Link
      to="/events"
      search={EVENTS_LIST_SEARCH}
      className="label inline-flex min-h-11 items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      All events
    </Link>
  )
}

export default function EventDetail({ eventId }: EventDetailProps) {
  const { event, battles, isLoading, isBattlesLoading, isError, error } =
    useEventDetail(eventId)

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load event'

  if (isLoading) {
    return (
      <div className="shell py-10" role="status" aria-live="polite">
        <span className="sr-only">Loading event…</span>
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="aspect-[3/4] w-full max-w-[14rem] shrink-0 animate-pulse bg-surface-2" />
          <div className="min-w-0 flex-1">
            <div className="h-3 w-24 animate-pulse bg-surface-2" />
            <div className="mt-4 h-10 w-3/4 animate-pulse bg-surface-2" />
            <div className="mt-4 h-3 w-40 animate-pulse bg-surface-2" />
          </div>
        </div>
        <div className="mt-10">
          <LoadingRows rows={6} height="h-20" />
        </div>
      </div>
    )
  }

  if (isError || !event) {
    return (
      <div className="shell py-16">
        {isError ? (
          <ErrorState title="Could not load this event" message={errorMessage} />
        ) : (
          <EmptyState
            title="Event not found"
            hint="This event is not in the archive, or the link is out of date."
          />
        )}
        <div className="mt-5">
          <BackLink />
        </div>
      </div>
    )
  }

  const poster = resolveEventImage(event)
  const leagueName = event.league?.name
  const location = event.location
  const formattedDate = formatShortDate(event.date)

  return (
    <div className="pb-16">
      <header className="border-b-[3px] border-fg">
        <div className="shell pb-8 pt-4 sm:pb-10">
          <BackLink />

          <div className="mt-4 grid grid-cols-[6rem_minmax(0,1fr)] gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
            <div className="aspect-[3/4] w-full overflow-hidden border border-line bg-bg-inset bg-[image:var(--hatch)]">
              {poster ? (
                <img
                  src={poster}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-fg-subtle" aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="min-w-0">
              {leagueName ? <p className="strap">{leagueName}</p> : null}

              <h1 className="mt-3 font-display text-display-s uppercase text-fg">
                {event.name}
              </h1>

              <dl className="mt-5 hidden grid-cols-3 border-t border-line sm:grid">
                <EventFacts
                  formattedDate={formattedDate}
                  location={location}
                  battleCount={isBattlesLoading ? '-' : String(battles.length)}
                />
              </dl>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-3 border-t border-line sm:hidden">
            <EventFacts
              formattedDate={formattedDate}
              location={location}
              battleCount={isBattlesLoading ? '-' : String(battles.length)}
            />
          </dl>
        </div>
      </header>

      <div className="shell pt-10">
        <section>
          <div className="section-head">
            <h2>The card</h2>
            {!isBattlesLoading && battles.length > 0 ? (
              <span className="label">
                {battles.length} battle{battles.length === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>

          {isBattlesLoading ? (
            <LoadingRows rows={6} height="h-20" />
          ) : battles.length === 0 ? (
            <EmptyState
              title="No battles logged yet"
              hint="Battles from this event appear here once they are added to the archive."
            />
          ) : (
            <ol className="rows border-b border-line">
              {battles.map((battle, index) => {
                const thumb = battleThumbnail(battle)
                const views = battle.youtubeViews ?? 0

                return (
                  <li
                    key={battle._id}
                    className="fixture grid-cols-[2rem_5.5rem_minmax(0,1fr)] sm:grid-cols-[2.5rem_8rem_minmax(0,1fr)_auto]"
                  >
                    <span className="score text-2xl text-fg-subtle">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div className="aspect-video w-full overflow-hidden bg-bg-inset">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold uppercase leading-tight text-fg sm:text-xl">
                        <Link to={battleCardPath(battle)} className="stretched hover:text-accent">
                          {battle.name}
                        </Link>
                      </h3>
                      <EmceeLinks emcees={battle.emcees} />
                    </div>

                    {views > 0 ? (
                      <span className="tnum hidden shrink-0 items-center gap-1.5 text-sm text-fg-subtle sm:flex">
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        {views.toLocaleString()}
                      </span>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          )}

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-muted">
            {location?.name ? (
              <Link
                to="/locations/$locationId"
                params={{ locationId: location.slug ?? location._id }}
                className="wiki inline-flex min-h-11 items-center"
              >
                More events at {location.name}
              </Link>
            ) : null}
            <Link
              to="/events"
              search={
                event.league?._id
                  ? { ...EVENTS_LIST_SEARCH, league: event.league._id }
                  : EVENTS_LIST_SEARCH
              }
              className="wiki inline-flex min-h-11 items-center"
            >
              {leagueName ? `More ${leagueName} events` : 'Browse all events'}
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

function EventFacts({
  formattedDate,
  location,
  battleCount,
}: {
  formattedDate: string
  location: { _id: string; name: string; slug?: string | null } | null | undefined
  battleCount: string
}) {
  return (
    <>
      <div className="min-w-0 border-r border-line py-3 pr-3">
        <dt className="label">Date</dt>
        <dd className="tnum mt-1.5 text-sm text-fg">{formattedDate}</dd>
      </div>
      <div className="min-w-0 border-r border-line px-3 py-3">
        <dt className="label">Venue</dt>
        <dd className="mt-1.5 truncate text-sm text-fg">
          {location?.name ? (
            <Link
              to="/locations/$locationId"
              params={{ locationId: location.slug ?? location._id }}
              className="wiki"
            >
              {location.name}
            </Link>
          ) : (
            <span className="text-fg-subtle">Not recorded</span>
          )}
        </dd>
      </div>
      <div className="min-w-0 px-3 py-3">
        <dt className="label">Battles</dt>
        <dd className="score mt-1 text-2xl text-fg">{battleCount}</dd>
      </div>
    </>
  )
}
