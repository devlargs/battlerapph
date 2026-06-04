/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Calendar, ExternalLink, Loader2, Swords, User } from 'lucide-react'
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

type OmnisearchResultsProps = {
  query: string
  results: OmnisearchResults | undefined
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  onNavigate: (path: string) => void
  onClose: () => void
}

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
      <div className="flex items-center justify-center gap-2 py-12 text-gray-500 font-sans text-xs uppercase tracking-widest">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Searching…
      </div>
    )
  }

  if (isError) {
    return (
      <div className="py-12 text-center text-red-400/90 font-sans text-xs uppercase tracking-widest px-4">
        {errorMessage ?? 'Search unavailable'}
      </div>
    )
  }

  if (!hasResults) {
    return (
      <div className="py-12 text-center text-gray-500 font-sans text-xs uppercase tracking-widest">
        No matches found for "
        <span className="text-gray-300 font-semibold">{query}</span>"
      </div>
    )
  }

  const go = (path: string) => {
    onNavigate(path)
    onClose()
  }

  return (
    <div className="space-y-6">
      {emcees.length > 0 && (
        <section className="py-2 border-none">
          <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
            Emcees ({emcees.length})
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {emcees.map((emcee) => (
              <button
                key={emcee._id}
                type="button"
                onClick={() => go(emceePath(emcee))}
                className="w-full flex items-center gap-3 p-2 text-left bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 cursor-pointer"
              >
                {emcee.imageSource ? (
                  <img
                    src={emcee.imageSource}
                    alt={emceeDisplayName(emcee)}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-none object-cover border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-none bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-white/30" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-sans font-semibold text-xs text-white group-hover:text-accent transition-colors truncate uppercase">
                    {emceeDisplayName(emcee)}
                  </p>
                  <p className="font-mono text-[9px] text-white/40 uppercase truncate">
                    {emcee.shortDescription ?? 'Battle emcee'}
                  </p>
                </div>
                <User className="w-4 h-4 text-white/30 group-hover:text-white shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {battles.length > 0 && (
        <section className="py-2 border-none">
          <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
            Battles ({battles.length})
          </span>
          <div className="space-y-1">
            {battles.map((battle) => (
              <button
                key={battle._id}
                type="button"
                onClick={() => go(battlePath(battle))}
                className="w-full flex items-center justify-between gap-3 p-3 text-left bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-accent/5 border border-accent/25 flex items-center justify-center shrink-0">
                    <Swords className="w-4 h-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-sans font-semibold text-xs text-white group-hover:text-accent transition-colors truncate uppercase">
                      {battle.name}
                    </p>
                    <p className="font-mono text-[9px] text-white/40 truncate uppercase">
                      {[battle.leagueName, battle.eventName]
                        .filter(Boolean)
                        .join(' • ') || 'Battle'}{' '}
                      • {formatViews(battle.youtubeViews)}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-white shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="py-2 border-none">
          <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
            Events ({events.length})
          </span>
          <div className="space-y-1">
            {events.map((ev) => (
              <button
                key={ev._id}
                type="button"
                onClick={() => go(eventPath(ev))}
                className="w-full flex items-center justify-between gap-3 p-3 text-left bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-accent/5 border border-accent/25 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-sans font-semibold text-xs text-white group-hover:text-accent transition-colors truncate uppercase">
                      {ev.name}
                    </p>
                    <p className="font-mono text-[9px] text-white/40 uppercase truncate">
                      {ev.leagueName ?? 'Event'}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-white shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {verses.length > 0 && (
        <section className="py-2 border-none">
          <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
            Lyrics Match ({verses.length})
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {verses.map((verse) => (
              <button
                key={verse._id}
                type="button"
                onClick={() => go(versePath(verse))}
                className="w-full p-3 text-left bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group block cursor-pointer"
              >
                <div className="flex justify-between items-center mb-1 gap-2">
                  <span className="font-sans font-black text-[10px] text-accent uppercase truncate">
                    {verse.speaker}
                  </span>
                  <span className="font-mono text-[8px] bg-white/5 px-1.5 py-0.5 rounded-none text-gray-400 group-hover:bg-accent/20 group-hover:text-white shrink-0">
                    JUMP TO {formatTimestamp(verse.timestamp)}
                  </span>
                </div>
                <p className="font-mono text-[8px] text-white/35 uppercase truncate mb-1">
                  {verse.battleName}
                </p>
                <p className="font-sans text-xs text-gray-300 line-clamp-2 italic group-hover:text-white transition-colors">
                  &ldquo;{verse.text}&rdquo;
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
