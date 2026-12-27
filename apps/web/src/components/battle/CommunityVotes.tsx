import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import type { BattleVotes } from '@battlerapph/data'
import { useBattleVotes } from '#/hooks/use-battle-votes'
import type { Emcee } from '#/types'

const CORNER_BARS = ['bg-mc-1', 'bg-mc-2'] as const

const RETRY_BUTTON =
  'inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse'

function voteHint(isSignedIn: boolean, hasVoted: boolean) {
  if (!isSignedIn) return 'Sign in to vote. Each account gets one vote per battle.'
  if (!hasVoted) return 'Pick who won. You get one vote per battle and can change it later.'
  return 'Your vote is saved. Pick the other emcee to change it, or press yours again to take it back.'
}

function CornerTally({
  votes,
  share,
  isError,
  resultsHidden,
}: {
  votes: number | null
  share: number
  isError: boolean
  resultsHidden: boolean
}) {
  if (resultsHidden) {
    return (
      <span className="score mt-2 block text-4xl text-fg-subtle">
        <span aria-hidden="true">••</span>
        <span className="sr-only">Votes hidden</span>
      </span>
    )
  }
  if (votes === null) {
    return (
      <>
        <span className="score mt-2 block text-4xl text-fg-subtle" aria-hidden="true">–</span>
        <span className="tnum mt-1 block text-xs text-fg-subtle">
          {isError ? 'Votes not loaded' : 'Loading votes…'}
        </span>
      </>
    )
  }
  return (
    <>
      <span className="score mt-2 block text-4xl text-fg">{share}%</span>
      <span className="tnum mt-1 block text-xs text-fg-subtle">
        {votes.toLocaleString('en')} {votes === 1 ? 'vote' : 'votes'}
      </span>
    </>
  )
}

function cornerShares(votes: BattleVotes | null, firstId: string): [number, number] {
  if (!votes?.total) return [0, 0]
  const first = Math.round(((votes.counts[firstId] ?? 0) / votes.total) * 100)
  return [first, 100 - first]
}

export function CommunityVotes({
  battleId,
  corners,
  resultsHidden,
  revealResults,
}: {
  battleId: string
  corners: [Emcee, Emcee]
  resultsHidden: boolean
  revealResults: ReactNode
}) {
  const { votes, isSignedIn, isError, isSaving, retry, vote } = useBattleVotes(battleId)
  const shares = cornerShares(votes, corners[0].id)

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div
        className="grid grid-cols-2 gap-px border border-line bg-line"
        role="group"
        aria-label="Vote for the winner"
        aria-busy={isSaving || (!votes && !isError)}
      >
        {corners.map((emcee, index) => {
          const isMine = votes?.mine === emcee.id
          return (
            <button
              key={emcee.id}
              type="button"
              onClick={() => vote(emcee.id)}
              disabled={isSignedIn && !votes}
              aria-disabled={isSaving}
              aria-pressed={isMine}
              className={`relative min-w-0 px-4 pb-4 pt-5 text-left transition-colors duration-[--dur-fast] ease-out focus-visible:z-10 active:bg-surface-3 disabled:cursor-not-allowed ${
                isMine ? 'bg-surface-2' : 'bg-surface enabled:hover:bg-surface-2'
              }`}
            >
              <span className={`absolute inset-x-0 top-0 h-[3px] ${CORNER_BARS[index]}`} aria-hidden="true" />
              {isMine ? (
                <span className="strap strap-accent absolute bottom-3 right-3 text-xs">
                  <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="max-sm:sr-only">Yours</span>
                </span>
              ) : null}
              <span className="block truncate font-display text-lg font-bold uppercase text-fg">
                {emcee.name}
              </span>
              <CornerTally
                votes={votes ? (votes.counts[emcee.id] ?? 0) : null}
                share={shares[index]}
                isError={isError}
                resultsHidden={resultsHidden}
              />
            </button>
          )
        })}
      </div>

      {resultsHidden ? (
        revealResults
      ) : votes ? (
        <div
          className="flex h-2 w-full overflow-hidden bg-surface-3"
          role="img"
          aria-label={votes.total ? `Vote split: ${shares[0]}% to ${shares[1]}%` : 'No votes yet'}
        >
          <div
            className="h-full bg-mc-1 transition-[width] duration-[--dur-slow] ease-out"
            style={{ width: `${votes.total ? shares[0] : 50}%` }}
          />
          <div className="h-full flex-1 bg-mc-2" />
        </div>
      ) : (
        <div className="h-2 w-full bg-surface-3" aria-hidden="true" />
      )}

      {isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-fg-muted">The votes could not be loaded.</p>
          <button type="button" onClick={retry} className={RETRY_BUTTON}>
            Try again
          </button>
        </div>
      ) : (
        <p className="text-sm leading-normal text-fg-subtle">
          {voteHint(isSignedIn, Boolean(votes?.mine))}
        </p>
      )}
    </div>
  )
}
