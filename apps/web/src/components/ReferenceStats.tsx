/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExternalLink } from 'lucide-react'

import { useReferenceLeaderboards } from '#/hooks/use-reference-leaderboards'
import type { ReferenceLeaderboardEntry } from '#/services/graphql/queries/reference-leaderboards'
import { GraphQLError } from '#/utils/fetchGraphQL'
import { ErrorState, LoadingRows } from '#/components/ui/state'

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
    <section className="min-w-0">
      <div className="section-head">
        <h2>{title}</h2>
        <span className="tnum text-2xs uppercase tracking-label text-fg-subtle">
          {entries.length}
        </span>
      </div>
      <p className="mb-3 text-xs leading-normal text-fg-muted">{description}</p>

      {entries.length === 0 ? (
        <p className="border border-dashed border-line-strong px-4 py-6 text-sm text-fg-subtle">
          {emptyLabel}
        </p>
      ) : (
        <ol className="rows border-y border-line">
          {entries.map((entry) => {
            const href = entryHref(entry)

            return (
              <li key={`${title}-${entry.rank}-${entry.label}`}>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group flex items-center gap-3 py-2.5 transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
                  >
                    <LeaderboardRow entry={entry} linked />
                  </a>
                ) : (
                  <div className="flex items-center gap-3 py-2.5">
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
      <span
        className={`tnum flex h-6 w-6 shrink-0 items-center justify-center text-2xs font-bold ${
          entry.rank === 1
            ? 'bg-accent text-accent-fg'
            : 'border border-line text-fg-muted'
        }`}
      >
        {entry.rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-fg transition-colors group-hover:text-accent">
          {entry.label}
        </p>
        {entry.subtitle ? (
          <p className="truncate text-2xs text-fg-subtle">{entry.subtitle}</p>
        ) : null}
      </div>
      <span className="tnum shrink-0 whitespace-nowrap text-2xs uppercase tracking-label text-fg-muted">
        {entry.referenceCount} ref{entry.referenceCount === 1 ? '' : 's'}
      </span>
      {linked ? (
        <ExternalLink
          className="h-3.5 w-3.5 shrink-0 text-fg-subtle transition-colors group-hover:text-accent"
          aria-hidden="true"
        />
      ) : null}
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
    <div className="shell py-8">
      <header className="border-b border-line-strong pb-6">
        <p className="label text-fg-subtle">Analytics</p>
        <h1 className="mt-2 font-display text-display-s text-fg">
          Reference leaderboards
        </h1>
        <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
          Who gets cited most across the archive — emcees, events, leagues, lines
          and verse groups, including parody callouts. Counts come from annotated
          references in battle transcripts.
        </p>
      </header>

      <div className="pt-8">
        {isLoading ? (
          <LoadingRows rows={12} height="h-12" />
        ) : isError ? (
          <ErrorState title="Could not load leaderboards" message={errorMessage} />
        ) : data ? (
          <>
            <div className="grid grid-cols-1 gap-10 xl:grid-cols-2 xl:gap-x-12">
              <LeaderboardSection
                title="Emcees"
                description="References pointing to an emcee."
                entries={data.referencedEmcees}
                emptyLabel="No emcee references yet."
              />
              <LeaderboardSection
                title="Events"
                description="References pointing to an event."
                entries={data.referencedEvents}
                emptyLabel="No event references yet."
              />
              <LeaderboardSection
                title="Leagues"
                description="References pointing to a league."
                entries={data.referencedLeagues}
                emptyLabel="No league references yet."
              />
              <LeaderboardSection
                title="Lines"
                description="Line-to-line references across battles."
                entries={data.referencedLines}
                emptyLabel="No line references yet."
              />
              <LeaderboardSection
                title="Verse groups"
                description="Lines or highlights citing a verse group."
                entries={data.referencedVerseGroups}
                emptyLabel="No verse group references yet."
              />
              <LeaderboardSection
                title="Parodied lines"
                description="Lines called out as parodies of another bar."
                entries={data.parodiedLines}
                emptyLabel="No parodied lines yet."
              />
              <LeaderboardSection
                title="Parodied verse groups"
                description="Verse groups referenced as parodies."
                entries={data.parodiedVerseGroups}
                emptyLabel="No parodied verse groups yet."
              />
            </div>

            <p className="mt-10 border-t border-line pt-5 text-2xs uppercase tracking-label text-fg-subtle">
              Counts reflect published references only.
            </p>
          </>
        ) : null}
      </div>
    </div>
  )
}
