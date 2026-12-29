import { ThumbsDown, ThumbsUp } from 'lucide-react'
import type { ContributionVoting } from '#/hooks/use-contribution-votes'

const count = (value: number) => value.toLocaleString('en-US')
const counted = (value: number, noun: string) => `${count(value)} ${value === 1 ? noun : `${noun}s`}`

const BUTTON =
  'tnum inline-flex min-h-11 min-w-16 items-center justify-center gap-2 border px-3 text-sm font-semibold transition-colors duration-[--dur-fast] ease-out focus-visible:z-10 active:bg-surface-3 disabled:cursor-not-allowed'
const IDLE = 'border-line-strong text-fg-muted enabled:hover:border-fg enabled:hover:text-fg'
const LIKED = 'z-[1] border-accent bg-accent-soft text-fg'
const DISLIKED = 'z-[1] border-fg bg-surface-3 text-fg'

export function VoteButtons({
  id,
  subject,
  isOwn,
  voting,
}: {
  id: string
  subject: string
  isOwn: boolean
  voting: ContributionVoting
}) {
  const tally = voting.tallyOf(id)

  if (voting.isError && !tally) {
    return (
      <button
        type="button"
        onClick={voting.retry}
        className="mt-3 inline-flex min-h-11 items-center text-sm text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
      >
        Likes did not load. Try again
      </button>
    )
  }

  if (isOwn) {
    return (
      <p className="tnum mt-3 flex min-h-11 items-center text-sm text-fg-muted">
        {tally ? `${counted(tally.likes, 'like')} · ${counted(tally.dislikes, 'dislike')}` : ''}
      </p>
    )
  }

  return (
    <div role="group" aria-label={`Rate this ${subject}`} className="mt-3 flex">
      <button
        type="button"
        disabled={!tally}
        aria-pressed={tally?.mine === 1}
        aria-label={tally ? `Like, ${counted(tally.likes, 'like')}` : 'Like'}
        onClick={() => voting.vote(id, 1)}
        className={`${BUTTON} ${tally?.mine === 1 ? LIKED : IDLE}`}
      >
        <ThumbsUp className="h-4 w-4 shrink-0" fill={tally?.mine === 1 ? 'currentColor' : 'none'} aria-hidden="true" />
        {tally ? count(tally.likes) : '–'}
      </button>
      <button
        type="button"
        disabled={!tally}
        aria-pressed={tally?.mine === -1}
        aria-label={tally ? `Dislike, ${counted(tally.dislikes, 'dislike')}` : 'Dislike'}
        onClick={() => voting.vote(id, -1)}
        className={`${BUTTON} -ml-px ${tally?.mine === -1 ? DISLIKED : IDLE}`}
      >
        <ThumbsDown className="h-4 w-4 shrink-0" fill={tally?.mine === -1 ? 'currentColor' : 'none'} aria-hidden="true" />
        {tally ? count(tally.dislikes) : '–'}
      </button>
    </div>
  )
}
