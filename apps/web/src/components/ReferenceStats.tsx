/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BarChart3, ExternalLink, Loader2, Trophy } from 'lucide-react'

import { useReferenceLeaderboards } from '#/hooks/use-reference-leaderboards'
import type { ReferenceLeaderboardEntry } from '#/services/graphql/queries/reference-leaderboards'
import { GraphQLError } from '#/utils/fetchGraphQL'

function entryHref(entry: ReferenceLeaderboardEntry): string | null {
  if (entry.emceeSlug || entry.emceeId) {
    return `/emcees/${entry.emceeSlug ?? entry.emceeId}`
  }

  if (entry.eventSlug || entry.eventId) {
    return `/events/${entry.eventSlug ?? entry.eventId}`
  }

  if (entry.leagueSlug || entry.leagueId) {
    return `/leagues/${entry.leagueSlug ?? entry.leagueId}`
  }

  if (entry.battleSlug || entry.battleId) {
    const battle = entry.battleSlug ?? entry.battleId
    if (entry.lineTimestamp != null && !Number.isNaN(entry.lineTimestamp)) {
      return `/battles/${battle}/watch?t=${Math.floor(entry.lineTimestamp)}`
    }

    return `/battles/${battle}`
  }

  return null
}

function LeaderboardSection({
  title,
  description,
  entries,
  emptyLabel,
}: {
  title: string
  description: string
  entries: ReferenceLeaderboardEntry[]
  emptyLabel: string
}) {
  return (
    <section className="border border-white/10 bg-[#0e0e11] p-5 sm:p-6">
      <div className="mb-4 space-y-1 border-b border-white/10 pb-4">
        <h2 className="font-serif italic text-xl font-bold text-white">{title}</h2>
        <p className="text-[11px] font-mono uppercase tracking-wider text-gray-500">
          {description}
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="py-6 text-center text-xs font-mono uppercase tracking-wider text-gray-500">
          {emptyLabel}
        </p>
      ) : (
        <ol className="space-y-2">
          {entries.map((entry) => {
            const href = entryHref(entry)

            return (
              <li key={`${title}-${entry.rank}-${entry.label}`}>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-start gap-3 rounded-none border border-transparent px-2 py-2 transition-colors hover:border-white/10 hover:bg-white/[0.03]"
                  >
                    <LeaderboardRow entry={entry} linked />
                  </a>
                ) : (
                  <div className="flex items-start gap-3 px-2 py-2">
                    <LeaderboardRow entry={entry} linked={false} />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function LeaderboardRow({
  entry,
  linked,
}: {
  entry: ReferenceLeaderboardEntry
  linked: boolean
}) {
  return (
    <>
      <span className="mt-0.5 w-8 shrink-0 font-mono text-xs font-bold tabular-nums text-accent">
        #{entry.rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white group-hover:text-accent transition-colors">
          {entry.label}
        </p>
        {entry.subtitle ? (
          <p className="truncate text-[11px] text-gray-500">{entry.subtitle}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-gray-400">
          {entry.referenceCount} ref{entry.referenceCount === 1 ? '' : 's'}
        </span>
        {linked ? (
          <ExternalLink className="size-3.5 text-gray-500 group-hover:text-accent" />
        ) : null}
      </div>
    </>
  )
}

export default function ReferenceStats() {
  const { data, isLoading, isError, error } = useReferenceLeaderboards(20)

  const errorMessage =
    error instanceof GraphQLError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load reference stats'

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-3 border-b border-white/10 pb-8">
        <div className="inline-flex items-center gap-2 border border-accent/20 bg-accent/5 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-accent">
          <BarChart3 className="size-3.5" />
          Reference analytics
        </div>
        <h1 className="font-serif italic text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Lyric Reference Leaderboards
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-gray-400">
          Most-cited emcees, events, leagues, lines, and verse groups across the
          archive — including parody callouts. Rankings are based on annotated
          references in battle transcripts.
        </p>
      </header>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-24 font-mono text-xs uppercase tracking-widest text-gray-500">
          <Loader2 className="size-4 animate-spin text-accent" />
          Loading leaderboards…
        </div>
      ) : null}

      {isError ? (
        <div className="border border-red-500/20 bg-red-500/5 px-4 py-8 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-red-300">
            {errorMessage}
          </p>
        </div>
      ) : null}

      {data ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <LeaderboardSection
            title="Most referenced emcees"
            description="Highlight references pointing to an emcee"
            entries={data.referencedEmcees}
            emptyLabel="No emcee references yet"
          />
          <LeaderboardSection
            title="Most referenced events"
            description="Highlight references pointing to an event"
            entries={data.referencedEvents}
            emptyLabel="No event references yet"
          />
          <LeaderboardSection
            title="Most referenced leagues"
            description="Highlight references pointing to a league"
            entries={data.referencedLeagues}
            emptyLabel="No league references yet"
          />
          <LeaderboardSection
            title="Most referenced lines"
            description="Line-to-line references across battles"
            entries={data.referencedLines}
            emptyLabel="No line references yet"
          />
          <LeaderboardSection
            title="Most referenced verse groups"
            description="Lines or highlights citing a verse group"
            entries={data.referencedVerseGroups}
            emptyLabel="No verse group references yet"
          />
          <LeaderboardSection
            title="Most parodied lines"
            description="Lines called out as parodies of another bar"
            entries={data.parodiedLines}
            emptyLabel="No parodied lines yet"
          />
          <LeaderboardSection
            title="Most parodied verse groups"
            description="Verse groups referenced as parodies"
            entries={data.parodiedVerseGroups}
            emptyLabel="No parodied verse groups yet"
          />
        </div>
      ) : null}

      {!isLoading && !isError && data ? (
        <p className="flex items-center gap-2 border-t border-white/10 pt-6 font-mono text-[10px] uppercase tracking-wider text-gray-600">
          <Trophy className="size-3.5 text-accent/70" />
          Counts reflect published references in the verse_references collection.
        </p>
      ) : null}
    </div>
  )
}
