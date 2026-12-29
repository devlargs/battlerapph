/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Eye, EyeOff, ImageIcon, Maximize2, PenLine } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useEventDetail } from '#/hooks/use-event-detail'
import { DataError, type EventBattleSummary, resolveEventImage, totalYoutubeViews } from '@battlerapph/data'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { youtubeCardThumbnailUrl } from '@battlerapph/utils'
import { SuggestFactsCorrectionDialog } from '#/components/battle/SuggestFactsCorrectionDialog'
import { eventFactChoices } from '#/lib/event-facts'
import LeagueLink from '#/components/ui/LeagueLink'
import { EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import { EventDate } from '#/components/ui/EventDate'
import { LastUpdatedBy } from '#/components/ui/LastUpdatedBy'
import { Img } from '#/components/ui/Img'
import EventBattleLine from '#/components/event/EventBattleLine'
import EventNeighbourLinks from '#/components/event/EventNeighbourLinks'
import { useHideResults } from '#/hooks/use-hide-results'
import { hasRecordedResult } from '#/lib/event-results'
import { eventIntro } from '#/lib/seo/event-seo'

interface EventDetailProps {
  eventId: string
}

function battleCardPath(battle: EventBattleSummary): string {
  return `/battles/${battle.slug ?? battle._id}`
}

function battleThumbnail(battle: EventBattleSummary): string | undefined {
  const ytId = battle.youtubeId ?? null
  return youtubeCardThumbnailUrl(ytId) ?? undefined
}

function BackLink() {
  return (
    <Link
      to="/events"
      search={EVENTS_SEARCH_DEFAULTS}
      className="label inline-flex min-h-11 items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      All events
    </Link>
  )
}

export default function EventDetail({ eventId }: EventDetailProps) {
  const {
    event,
    battles,
    isLoading,
    isBattlesLoading,
    isBattlesError,
    retryBattles,
    isError,
    error,
  } = useEventDetail(eventId)
  const isBattleCountUnknown = isBattlesLoading || isBattlesError
  const [isCorrecting, setIsCorrecting] = useState(false)
  const { hideResults } = useHideResults()
  const [revealedId, setRevealedId] = useState<string | null>(null)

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
        <div className="grid gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:items-center md:gap-10">
          <div className="mx-auto aspect-[3/4] w-full max-w-[20rem] animate-pulse bg-surface-2 md:max-w-none" />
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
  const isRevealed = revealedId === event._id
  const resultsHidden = hideResults && !isRevealed
  const hasResults = battles.some(hasRecordedResult)

  return (
    <div className="pb-16">
      <header className="relative isolate overflow-hidden border-b-[3px] border-fg">
        {poster ? <PosterBackdrop src={poster} /> : null}

        <div className="shell pb-8 pt-4 sm:pb-10">
          <BackLink />

          <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:items-center md:gap-10">
            <EventPoster src={poster} eventName={event.name} />

            <div className="min-w-0">
              {leagueName ? (
                <LeagueLink
                  id={event.league?._id}
                  slug={event.league?.slug}
                  name={leagueName}
                  className="strap transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
                />
              ) : null}

              <h1 className="mt-3 font-display text-display-s uppercase text-fg">
                {event.name}
              </h1>

              <dl className="mt-5 grid grid-cols-2 border-t border-line">
                <EventFacts
                  date={event.date}
                  location={location}
                  battleCount={isBattleCountUnknown ? '-' : String(battles.length)}
                  views={isBattleCountUnknown ? null : totalYoutubeViews(battles)}
                  note={event.note}
                />
              </dl>

              <button
                type="button"
                onClick={() => setIsCorrecting(true)}
                className="mt-5 inline-flex min-h-11 items-center gap-2 border border-line-strong px-3 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                Suggest a correction
              </button>
            </div>
          </div>
        </div>
      </header>

      {isCorrecting ? (
        <SuggestFactsCorrectionDialog
          page="event"
          pageId={event._id}
          choices={eventFactChoices(event, poster, isBattleCountUnknown ? null : battles.length)}
          onClose={() => setIsCorrecting(false)}
        />
      ) : null}

      <div className="shell pt-10">
        <section>
          <div className="section-head">
            <h2>{hasResults ? 'Lineup & results' : 'Lineup'}</h2>
            {!isBattlesLoading && battles.length > 0 ? (
              <span className="label">
                {battles.length} battle{battles.length === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>

          {battles.length > 0 ? (
            <p className="mb-6 max-w-[65ch] text-base leading-relaxed text-fg-muted">
              {eventIntro(event, battles)}
            </p>
          ) : null}

          {resultsHidden && hasResults ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-line bg-surface bg-[image:var(--hatch)] px-4 py-3">
              <p className="flex items-center gap-2 text-sm text-fg">
                <EyeOff className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                Results are hidden.
              </p>
              <button
                type="button"
                onClick={() => setRevealedId(event._id)}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                Reveal results
              </button>
            </div>
          ) : null}

          {isBattlesLoading ? (
            <LoadingRows rows={6} height="h-20" />
          ) : isBattlesError ? (
            <ErrorState
              title="Could not load the lineup"
              message="The archive is having trouble right now. Give it a moment and try again."
              onRetry={retryBattles}
            />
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
                        <Img src={thumb} alt={`${battle.name} thumbnail`} width={320} height={180} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <h3 className="min-w-0 font-display text-lg font-bold uppercase leading-tight text-fg sm:text-xl">
                          <Link to={battleCardPath(battle)} className="stretched hover:text-accent">
                            {battle.name}
                          </Link>
                        </h3>
                        {battle.isMainEvent ? <span className="strap strap-accent">Main event</span> : null}
                      </div>
                      <EventBattleLine
                        battle={battle}
                        resultsHidden={resultsHidden}
                        isRevealed={isRevealed}
                      />
                    </div>

                    {!thumb ? (
                      <span className="col-start-3 text-sm text-fg-subtle sm:col-start-auto sm:whitespace-nowrap">
                        No video yet
                      </span>
                    ) : views > 0 ? (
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

          <EventNeighbourLinks eventId={event._id} />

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
            {leagueName ? (
              <LeagueLink
                id={event.league?._id}
                slug={event.league?.slug}
                name={`More from ${leagueName}`}
                className="wiki inline-flex min-h-11 items-center"
              />
            ) : (
              <Link
                to="/events"
                search={EVENTS_SEARCH_DEFAULTS}
                className="wiki inline-flex min-h-11 items-center"
              >
                Browse all events
              </Link>
            )}
          </div>
        </section>
      </div>
      <LastUpdatedBy recordId={event._id} />
    </div>
  )
}

function PosterBackdrop({ src }: { src: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <Img src={src} decorative width={800} height={1000} eager className="h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
      <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/70 to-bg" />
    </div>
  )
}

function EventPoster({ src, eventName }: { src: string | null | undefined; eventName: string }) {
  if (!src) {
    return (
      <div className="mx-auto flex aspect-[3/4] w-full max-w-[16rem] items-center justify-center border border-line bg-bg-inset bg-[image:var(--hatch)] md:max-w-none">
        <ImageIcon className="h-10 w-10 text-fg-subtle" aria-hidden="true" />
      </div>
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group relative mx-auto block w-fit max-w-full cursor-zoom-in border border-line-strong bg-bg-inset shadow-lg transition-colors hover:border-fg focus-visible:border-fg focus-visible:outline-none"
        >
          <Img src={src} alt={`${eventName} poster`} width={800} height={1000} priority className="block h-auto max-h-[70dvh] w-auto max-w-full object-contain md:max-h-[32rem]" />
          <span className="label absolute bottom-2 right-2 inline-flex items-center gap-1.5 bg-bg/85 px-2 py-1 text-fg opacity-90 transition-opacity group-hover:opacity-100">
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            View full size
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        overlayClassName="bg-bg/90"
        className="inset-0 flex max-h-none items-center justify-center border-0 bg-transparent p-4 sm:inset-0 sm:top-0 sm:left-0 sm:max-h-none sm:max-w-none sm:translate-x-0 sm:translate-y-0 sm:border-0 sm:p-8"
      >
        <DialogTitle className="sr-only">{eventName} poster</DialogTitle>
        <DialogClose asChild>
          <Img src={src} alt={`${eventName} poster`} width={800} height={1000} eager className="h-auto max-h-[calc(100dvh-2rem)] w-auto max-w-full cursor-zoom-out object-contain sm:max-h-[calc(100dvh-4rem)]" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

function EventFacts({
  date,
  location,
  battleCount,
  views,
  note,
}: {
  date: string
  location: { _id: string; name: string; slug?: string | null } | null | undefined
  battleCount: string
  views: number | null
  note: string | null | undefined
}) {
  return (
    <>
      <div className="min-w-0 border-b border-r border-line py-3 pr-3">
        <dt className="label">Date</dt>
        <dd className="tnum mt-1.5 text-sm text-fg">
          <EventDate value={date} />
        </dd>
      </div>
      <div className="min-w-0 border-b border-line px-3 py-3">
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
      <div className="min-w-0 border-r border-line py-3 pr-3">
        <dt className="label">Battles</dt>
        <dd className="score mt-1 text-2xl text-fg">{battleCount}</dd>
      </div>
      <div className="min-w-0 px-3 py-3">
        <dt className="label">YouTube views</dt>
        {views === 0 ? (
          <dd className="mt-1.5 text-sm text-fg-subtle">None yet</dd>
        ) : (
          <dd className="score mt-1 text-2xl text-fg">{views?.toLocaleString('en-US') ?? '-'}</dd>
        )}
      </div>
      {note ? (
        <div className="col-span-2 min-w-0 border-y border-line py-4">
          <dt className="label">Note</dt>
          <dd className="mt-2.5 max-w-[60ch] whitespace-pre-line text-pretty break-words text-lg leading-relaxed text-fg">
            {note}
          </dd>
        </div>
      ) : null}
    </>
  )
}
