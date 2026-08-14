/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Calendar, Quote, Swords, User } from 'lucide-react'
import type { OmnisearchResults } from '#/services/meilisearch/types'
import {
  battlePath,
  emceeDisplayName,
  emceePath,
  eventPath,
  formatTimestamp,
  formatViews,
  versePath,
} from '#/services/meilisearch/omnisearch'
import Highlight from '#/components/ui/Highlight'
import { EmptyState, ErrorState } from '#/components/ui/state'

type OmnisearchResultsProps = {
  query: string
  results: OmnisearchResults | undefined
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  onNavigate: (path: string) => void
  onClose: () => void
}

function GroupHead({ label, count }: { label: string; count: number }) {
  return (
    <div className="sticky top-0 z-10 flex items-baseline justify-between gap-2 border-b border-line bg-surface px-4 py-2">
      <span className="label text-accent">{label}</span>
      <span className="tnum text-2xs text-fg-subtle">{count}</span>
    </div>
  )
}

const ROW =
  'group flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-[--dur-fast] ease-out hover:bg-surface-2'

export default function OmnisearchResultsPanel({
  query,
  results,
  isLoading,
  isError,
  errorMessage,
  onNavigate,
  onClose,
}: OmnisearchResultsProps) {
  const emcees = results?.emcees ?? []
  const battles = results?.battles ?? []
  const events = results?.events ?? []
  const verses = results?.verses ?? []

  const hasResults =
    emcees.length > 0 ||
    battles.length > 0 ||
    events.length > 0 ||
    verses.length > 0

  if (isLoading && !results) {
    return (
      <div className="p-4" role="status" aria-live="polite">
        <span className="sr-only">Searching…</span>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-2.5">
            <div className="h-8 w-8 shrink-0 animate-pulse bg-surface-2" />
            <div
              className="h-3 animate-pulse bg-surface-2"
              style={{ width: `${62 - ((i * 9) % 30)}%` }}
            />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-4">
        <ErrorState title="Search unavailable" message={errorMessage} />
      </div>
    )
  }

  if (!hasResults) {
    return (
      <div className="p-4">
        <EmptyState
          title={`No matches for “${query}”`}
          hint="Try an emcee alias, a league name, or a phrase from a verse."
        />
      </div>
    )
  }

  const go = (path: string) => {
    onNavigate(path)
    onClose()
  }

  return (
    <div>
      {emcees.length > 0 ? (
        <section>
          <GroupHead label="Emcees" count={emcees.length} />
          <ul className="rows">
            {emcees.map((emcee) => (
              <li key={emcee._id}>
                <button type="button" onClick={() => go(emceePath(emcee))} className={ROW}>
                  {emcee.imageSource ? (
                    <img
                      src={emcee.imageSource}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 shrink-0 object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-line">
                      <User className="h-4 w-4 text-fg-subtle" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base text-fg transition-colors group-hover:text-accent">
                      <Highlight text={emceeDisplayName(emcee)} query={query} />
                    </p>
                    {emcee.shortDescription ? (
                      <p className="truncate text-xs text-fg-muted">
                        <Highlight text={emcee.shortDescription} query={query} />
                      </p>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {battles.length > 0 ? (
        <section>
          <GroupHead label="Battles" count={battles.length} />
          <ul className="rows">
            {battles.map((battle) => (
              <li key={battle._id}>
                <button type="button" onClick={() => go(battlePath(battle))} className={ROW}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-accent-line bg-accent-soft">
                    <Swords className="h-4 w-4 text-accent" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-fg transition-colors group-hover:text-accent">
                      <Highlight text={battle.name} query={query} />
                    </p>
                    <p className="truncate text-2xs text-fg-subtle">
                      {[battle.leagueName, battle.eventName].filter(Boolean).join(' · ') ||
                        'Battle'}{' '}
                      · {formatViews(battle.youtubeViews)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {events.length > 0 ? (
        <section>
          <GroupHead label="Events" count={events.length} />
          <ul className="rows">
            {events.map((ev) => (
              <li key={ev._id}>
                <button type="button" onClick={() => go(eventPath(ev))} className={ROW}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-accent-line bg-accent-soft">
                    <Calendar className="h-4 w-4 text-accent" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-fg transition-colors group-hover:text-accent">
                      <Highlight text={ev.name} query={query} />
                    </p>
                    <p className="truncate text-2xs text-fg-subtle">
                      {ev.leagueName ?? 'Event'}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {verses.length > 0 ? (
        <section>
          <GroupHead label="Verses" count={verses.length} />
          <ul className="rows">
            {verses.map((verse) => (
              <li key={verse._id}>
                <button
                  type="button"
                  onClick={() => go(versePath(verse))}
                  className="group flex w-full flex-col items-start gap-1.5 px-4 py-3 text-left transition-colors duration-[--dur-fast] ease-out hover:bg-surface-2"
                >
                  <div className="flex w-full flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="label whitespace-nowrap text-accent">
                      {verse.speaker}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-2xs text-fg-subtle">
                      {verse.battleName}
                    </span>
                    <span className="tnum whitespace-nowrap border border-line px-1.5 py-0.5 text-2xs text-fg-muted transition-colors group-hover:border-accent-line group-hover:text-accent">
                      {formatTimestamp(verse.timestamp)}
                    </span>
                  </div>
                  {/* Lyric line — left rule, generous leading, matched terms marked */}
                  <p className="border-l-2 border-line-strong pl-3 text-sm leading-loose text-fg-muted transition-colors group-hover:border-accent group-hover:text-fg">
                    <Highlight text={verse.text} query={query} />
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="flex items-center gap-2 border-t border-line px-4 py-3 text-2xs text-fg-subtle">
        <Quote className="h-3 w-3 shrink-0" aria-hidden="true" />
        Verse matches jump straight to the timestamp.
      </p>
    </div>
  )
}
