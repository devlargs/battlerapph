/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from 'lucide-react'

import { useReferenceLeaderboards } from '#/hooks/use-reference-leaderboards'
import { DataError, type ReferenceLeaderboardEntry } from '@battlerapph/data'
import { leaderboardEntryHref } from '#/lib/reference-leaderboard-links'
import { ErrorState, LoadingRows } from '#/components/ui/state'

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
        <span className="score text-xl text-fg-subtle">{entries.length}</span>
      </div>
      <p className="-mt-3 mb-3 text-sm leading-normal text-fg-muted">{description}</p>

      {entries.length === 0 ? (
        <p className="border border-line bg-surface bg-[image:var(--hatch)] px-4 py-6 text-sm text-fg-subtle">
          {emptyLabel}
        </p>
      ) : (
        <ol className="rows border-b border-line">
          {entries.map((entry) => {
            const href = leaderboardEntryHref(entry)

            return (
              <li key={`${title}-${entry.rank}-${entry.label}`}>
                {href ? (
                  <a
                    href={href}
                    className="group flex min-h-12 items-center gap-3 px-1 py-2 transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
                  >
                    <LeaderboardRow entry={entry} linked />
                  </a>
                ) : (
                  <div className="flex min-h-12 items-center gap-3 px-1 py-2">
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
        className={`score w-8 shrink-0 text-right text-2xl ${
          entry.rank === 1 ? 'text-accent' : 'text-fg-subtle'
        }`}
      >
        {entry.rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium text-fg underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
          {entry.label}
        </p>
        {entry.subtitle ? (
          <p className="truncate text-xs text-fg-subtle">{entry.subtitle}</p>
        ) : null}
      </div>
      <span className="shrink-0 whitespace-nowrap text-right">
        <span className="score block text-xl text-fg">{entry.referenceCount}</span>
        <span className="block text-xs text-fg-subtle">ref{entry.referenceCount === 1 ? '' : 's'}</span>
      </span>
      {linked ? (
        <ArrowRight
          className="h-4 w-4 shrink-0 text-fg-subtle transition-colors group-hover:text-fg"
          aria-hidden="true"
        />
      ) : null}
    </>
  )
}

export default function ReferenceStats() {
  const { data, isLoading, isError, error } = useReferenceLeaderboards(20)

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load reference stats'

  return (
    <div className="shell py-8 sm:py-12">
      <header className="pb-2">
        <span className="strap">Stats</span>
        <h1 className="mt-4 font-display text-display font-extrabold uppercase text-fg">
          Reference leaderboards
        </h1>
        <p className="mt-4 max-w-measure text-base leading-normal text-fg-muted">
          Who gets cited most across the archive: emcees, events, leagues, lines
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
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-x-12">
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

            <p className="mt-12 border-t border-line pt-5 text-xs text-fg-subtle">
              Counts reflect published references only.
            </p>
          </>
        ) : null}
      </div>
    </div>
  )
}
