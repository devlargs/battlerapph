/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from '@tanstack/react-router'
import { ArrowLeft, Calendar, Eye, ImageIcon, MapPin } from 'lucide-react'
import { useEventDetail } from '#/hooks/use-event-detail'
import { resolveEventImage } from '#/services/supabase/events'
import type { EventBattleSummary } from '#/services/supabase/types/battle'
import { DataError } from '#/services/supabase/client'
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

function formatEmceeMatchup(emcees: EventBattleSummary['emcees']): string {
  if (emcees.length === 0) return '-'
  if (emcees.length === 1) return emcees[0].alias
  return `${emcees[0].alias} vs ${emcees[1].alias}`
}

function BackLink() {
  return (
    <Link
      to="/events"
      search={EVENTS_LIST_SEARCH}
      className="label inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-accent"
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
      <header className="border-b border-line-strong bg-bg-inset">
        <div className="shell py-6 sm:py-8">
          <BackLink />

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:gap-8">
            <div className="aspect-[3/4] w-full max-w-[13rem] shrink-0 overflow-hidden bg-surface">
              {poster ? (
                <img
                  src={poster}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center">
                  <ImageIcon className="h-10 w-10 text-fg-subtle" aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              {leagueName ? (
                <p className="label text-accent">{leagueName}</p>
              ) : null}

              <h1 className="mt-3 font-display text-display-s text-fg">
                {event.name}
              </h1>

              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-5">
                <div className="min-w-0">
                  <dt className="label text-fg-subtle">Date</dt>
                  <dd className="tnum mt-1.5 flex items-center gap-2 text-sm text-fg">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    {formattedDate}
                  </dd>
                </div>
                {location?.name ? (
                  <div className="min-w-0">
                    <dt className="label text-fg-subtle">Location</dt>
                    <dd className="mt-1.5 flex items-center gap-2 text-sm text-fg">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      <Link
                        to="/locations/$locationId"
                        params={{ locationId: location.slug ?? location._id }}
                        className="transition-colors hover:text-accent"
                      >
                        {location.name}
                      </Link>
                    </dd>
                  </div>
                ) : null}
                <div className="min-w-0">
                  <dt className="label text-fg-subtle">Battles</dt>
                  <dd className="tnum mt-1.5 text-sm text-fg">
                    {isBattlesLoading ? '-' : battles.length}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </header>

      <div className="shell pt-8">
        <section>
          <div className="section-head">
            <h2>Card</h2>
            {!isBattlesLoading && battles.length > 0 ? (
              <span className="tnum text-2xs uppercase tracking-label text-fg-subtle">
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
            <ul className="rows border-y border-line">
              {battles.map((battle) => {
                const thumb = battleThumbnail(battle)

                return (
                  <li key={battle._id}>
                    <Link
                      to={battleCardPath(battle)}
                      className="group flex items-center gap-3 py-3 transition-colors duration-[--dur-fast] ease-out hover:bg-surface sm:gap-4"
                    >
                      <div className="aspect-video w-24 shrink-0 overflow-hidden bg-bg-inset sm:w-32">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-lg text-fg transition-colors group-hover:text-accent sm:text-xl">
                          {battle.name}
                        </h3>
                        <p className="mt-1 truncate text-xs text-fg-muted">
                          {formatEmceeMatchup(battle.emcees)}
                        </p>
                      </div>

                      {(battle.youtubeViews ?? 0) > 0 ? (
                        <span className="tnum hidden shrink-0 items-center gap-1.5 text-2xs uppercase tracking-label text-fg-subtle sm:flex">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          {(battle.youtubeViews ?? 0).toLocaleString()}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
