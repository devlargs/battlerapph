/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Calendar,
  Eye,
  ImageIcon,
  Loader2,
  MapPin,
} from 'lucide-react'
import { useEventDetail } from '#/hooks/use-event-detail'
import {
  formatEventDetailDate,
  resolveEventImage,
} from '#/services/graphql/events'
import type { EventBattleSummary } from '#/services/graphql/types/battle'
import { battleYoutubeThumbnail } from '#/services/meilisearch/battles'
import { GraphQLError } from '#/utils/fetchGraphQL'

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
  return battleYoutubeThumbnail(ytId) ?? undefined
}

function formatEmceeMatchup(emcees: EventBattleSummary['emcees']): string {
  if (emcees.length === 0) return '—'
  if (emcees.length === 1) return emcees[0].alias
  return `${emcees[0].alias} vs ${emcees[1].alias}`
}

export default function EventDetail({ eventId }: EventDetailProps) {
  const { event, battles, isLoading, isBattlesLoading, isError, error } =
    useEventDetail(eventId)

  const errorMessage =
    error instanceof GraphQLError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load event'

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-gray-500 font-sans text-xs uppercase tracking-widest">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Loading event…
      </div>
    )
  }

  if (isError) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">
          Could not load event
        </h2>
        <p className="text-sm text-gray-500">{errorMessage}</p>
        <Link
          to="/events"
          search={EVENTS_LIST_SEARCH}
          className="inline-block px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Events Archive
        </Link>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">
          Event not found
        </h2>
        <Link
          to="/events"
          search={EVENTS_LIST_SEARCH}
          className="inline-block px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Events Archive
        </Link>
      </div>
    )
  }

  const poster = resolveEventImage(event)
  const leagueName = event.league?.name
  const locationName = event.location?.name
  const formattedDate = formatEventDetailDate(event.date)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-in fade-in duration-300 font-sans">
      <Link
        to="/events"
        search={EVENTS_LIST_SEARCH}
        className="text-gray-400 hover:text-white text-xs flex items-center gap-1 font-bold uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Events Archive
      </Link>

      <div className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden shadow-2xl flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-60 h-80 shrink-0 bg-black relative border-r border-white/10">
          {poster ? (
            <img
              src={poster}
              alt={event.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/5">
              <ImageIcon className="w-12 h-12 text-white/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
        </div>

        <div className="p-6 flex-1 flex flex-col justify-between">
          <div className="space-y-3">
            {leagueName ? (
              <span className="font-mono text-[9px] bg-accent/15 text-accent border border-accent/25 px-3 py-1 rounded-none uppercase tracking-widest font-bold">
                {leagueName} Match Event
              </span>
            ) : null}
            <h1 className="font-serif italic text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              {event.name}
            </h1>

            <div className="space-y-2 text-sm text-gray-300 pt-2">
              <p className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide">
                <Calendar className="w-4 h-4 text-accent shrink-0" />
                {formattedDate}
              </p>
              {locationName ? (
                <p className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide">
                  <MapPin className="w-4 h-4 text-accent shrink-0" />
                  {locationName}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/10">
            <p className="text-xs text-white/50 uppercase tracking-wider leading-relaxed">
              Official historical ledger containing synchronized lyric distributions for battles at this event.
            </p>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h3 className="font-serif italic font-bold text-lg text-white">
          Matches Logged in this Event
          {!isBattlesLoading && battles.length > 0 ? (
            <span className="font-mono text-[10px] text-white/40 ml-2 not-italic">
              ({battles.length})
            </span>
          ) : null}
        </h3>

        {isBattlesLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-gray-500 text-xs uppercase tracking-widest">
            <Loader2 className="w-4 h-4 animate-spin text-accent" />
            Loading battles…
          </div>
        ) : battles.length === 0 ? (
          <p className="text-white/40 font-mono text-[10px] uppercase tracking-widest py-8 text-center">
            No battles logged for this event yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {battles.map((battle) => {
              const thumb = battleThumbnail(battle)

              return (
                <Link
                  key={battle._id}
                  to={battleCardPath(battle)}
                  className="bg-[#0f0f11] border border-white/10 hover:border-white/20 rounded-none overflow-hidden flex flex-col justify-between transition-all group"
                >
                  <div className="aspect-video relative overflow-hidden bg-black">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={battle.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/5">
                        <ImageIcon className="w-10 h-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />

                    {(battle.youtubeViews ?? 0) > 0 ? (
                      <span className="absolute bottom-2.5 right-2.5 font-mono text-[9px] text-[#aaa] bg-black/50 border border-white/5 px-2 py-0.5 rounded-none flex items-center gap-1">
                        <Eye className="w-3 h-3 text-accent" />
                        {(battle.youtubeViews ?? 0).toLocaleString()} Views
                      </span>
                    ) : null}
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-serif italic font-bold text-white text-base truncate pr-1 group-hover:text-accent transition-colors">
                      {battle.name}
                    </h4>

                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-wide font-bold text-gray-400">
                      <span className="truncate">{formatEmceeMatchup(battle.emcees)}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-black/45 border-t border-white/10 flex justify-between items-center text-[10px] text-accent font-bold uppercase tracking-wider group-hover:underline">
                    <span>Analyze battle</span>
                    <span>&rarr;</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
