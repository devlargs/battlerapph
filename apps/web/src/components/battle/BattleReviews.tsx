import { useId, useState, type FormEvent } from 'react'
import { Loader2, LogIn, Pencil, Send, Star, Trash2 } from 'lucide-react'
import {
  BATTLE_REVIEW_MAX_LENGTH,
  type BattleReview,
  type BattleReviewInput,
  DataError,
} from '@battlerapph/data'
import { useBattleReviews } from '#/hooks/use-battle-reviews'
import { useToast } from '#/hooks/useToast'
import {
  averageLabel,
  reviewCountLabel,
  reviewDate,
  reviewWasEdited,
} from '#/lib/battle-reviews'
import { useAuthPrompt } from '#/store/useAuthPrompt'

const RATINGS = [1, 2, 3, 4, 5]
const COUNTER_FROM = BATTLE_REVIEW_MAX_LENGTH - 200

const BUTTON_BASE =
  'inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out disabled:cursor-not-allowed disabled:opacity-50'
const OUTLINE_BUTTON = `${BUTTON_BASE} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse disabled:hover:border-line-strong disabled:hover:bg-transparent disabled:hover:text-fg`
const ACCENT_BUTTON = `${BUTTON_BASE} bg-accent text-accent-fg hover:bg-accent-hover disabled:hover:bg-accent`
const QUIET_BUTTON =
  'label inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:text-fg disabled:cursor-not-allowed disabled:opacity-50'
const DANGER_BUTTON =
  'label inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-destructive transition-colors duration-[--dur-fast] ease-out hover:text-fg disabled:cursor-not-allowed disabled:opacity-50'

function failureMessage(error: unknown, fallback: string): string {
  return error instanceof DataError ? error.message : fallback
}

function Stars({ rating, size }: { rating: number; size: string }) {
  return (
    <span className="flex shrink-0 gap-0.5" role="img" aria-label={`${rating} out of 5`}>
      {RATINGS.map((value) => (
        <Star
          key={value}
          className={`${size} ${value <= rating ? 'fill-accent text-accent' : 'text-fg-subtle'}`}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function ReviewForm({
  initial,
  isSaving,
  onSave,
  onCancel,
}: {
  initial: BattleReview | null
  isSaving: boolean
  onSave: (input: BattleReviewInput) => Promise<void>
  onCancel?: () => void
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [body, setBody] = useState(initial?.body ?? '')
  const [error, setError] = useState<string | null>(null)
  const textId = useId()
  const messageId = useId()
  const length = body.trim().length
  const isTooLong = length > BATTLE_REVIEW_MAX_LENGTH

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (isSaving) return
    if (rating === 0) return setError('Pick a rating from 1 to 5 stars.')
    if (length === 0) return setError('Write a few words about the battle.')
    if (isTooLong) return setError(`Keep it to ${BATTLE_REVIEW_MAX_LENGTH.toLocaleString('en-US')} characters.`)
    setError(null)
    try {
      await onSave({ rating, body })
    } catch (failure) {
      setError(failureMessage(failure, 'Could not save the review. Please try again.'))
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 border border-line bg-surface p-4">
      <div>
        <span className="label block text-fg-subtle">Rating</span>
        <div className="mt-2 flex items-center gap-3">
          <div className="-ml-2.5 flex" role="group" aria-label="Rating out of 5">
            {RATINGS.map((value) => (
              <button
                type="button"
                key={value}
                onClick={() => {
                  setRating(value)
                  setError(null)
                }}
                disabled={isSaving}
                aria-label={`${value} star${value === 1 ? '' : 's'}`}
                aria-pressed={value === rating}
                className="group flex h-11 w-10 items-center justify-center disabled:cursor-not-allowed"
              >
                <Star
                  className={`h-5 w-5 transition-colors duration-[--dur-fast] ease-out ${
                    value <= rating
                      ? 'fill-accent text-accent'
                      : 'text-fg-subtle group-hover:text-fg'
                  }`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
          <span className="tnum text-sm text-fg-subtle" aria-hidden="true">
            {rating === 0 ? 'Not rated' : `${rating} / 5`}
          </span>
        </div>
      </div>

      <div>
        <label htmlFor={textId} className="label block text-fg-subtle">
          Your read on the battle
        </label>
        <textarea
          id={textId}
          rows={4}
          value={body}
          onChange={(event) => {
            setBody(event.target.value)
            setError(null)
          }}
          disabled={isSaving}
          autoFocus={Boolean(initial)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? messageId : undefined}
          placeholder="Which bars landed, who took which round, and why…"
          className="mt-2 w-full resize-y border border-line bg-bg px-3 py-2.5 text-base leading-normal text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-fg disabled:opacity-60"
        />
        <div className="mt-1.5 flex min-h-5 items-start justify-between gap-3">
          <p id={messageId} role="alert" className="text-sm text-destructive">
            {error}
          </p>
          {length >= COUNTER_FROM ? (
            <p className={`tnum shrink-0 text-xs ${isTooLong ? 'text-destructive' : 'text-fg-subtle'}`}>
              {length.toLocaleString('en-US')} / {BATTLE_REVIEW_MAX_LENGTH.toLocaleString('en-US')}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-subtle">Posted under your username. One review per battle.</p>
        <div className="flex flex-wrap gap-2">
          {onCancel ? (
            <button type="button" onClick={onCancel} disabled={isSaving} className={OUTLINE_BUTTON}>
              Cancel
            </button>
          ) : null}
          <button type="submit" disabled={isSaving} aria-busy={isSaving || undefined} className={ACCENT_BUTTON}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            {isSaving ? 'Saving…' : initial ? 'Save changes' : 'Post review'}
          </button>
        </div>
      </div>
    </form>
  )
}

function ReviewEntry({
  review,
  isOwn,
  isRemoving,
  onEdit,
  onDelete,
}: {
  review: BattleReview
  isOwn: boolean
  isRemoving: boolean
  onEdit?: () => void
  onDelete?: () => void
}) {
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <article className={isOwn ? 'border border-line border-l-[3px] border-l-accent bg-surface p-4' : 'py-4'}>
      {isOwn ? <p className="label mb-2 text-accent">Your review</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 className="min-w-0 font-display text-lg font-bold normal-case text-fg [overflow-wrap:anywhere]">
          {review.author.username}
        </h3>
        <Stars rating={review.rating} size="h-3.5 w-3.5" />
      </div>
      <p className="tnum mt-1 text-xs text-fg-subtle">
        <time dateTime={review.createdAt}>{reviewDate(review.createdAt)}</time>
        {reviewWasEdited(review) ? ' · Edited' : ''}
      </p>
      <p className="mt-2 max-w-measure whitespace-pre-line text-base leading-normal text-fg-muted [overflow-wrap:anywhere]">
        {review.body}
      </p>

      {onEdit || onDelete ? (
        <div className="mt-1 flex flex-wrap items-center gap-x-5">
          {isConfirming ? (
            <>
              <span className="text-sm text-fg" role="status">
                Delete this review?
              </span>
              <button type="button" onClick={onDelete} disabled={isRemoving} className={DANGER_BUTTON}>
                {isRemoving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isRemoving ? 'Deleting…' : 'Yes, delete'}
              </button>
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                disabled={isRemoving}
                className={QUIET_BUTTON}
              >
                Keep it
              </button>
            </>
          ) : (
            <>
              {onEdit ? (
                <button type="button" onClick={onEdit} className={QUIET_BUTTON}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
              ) : null}
              {onDelete ? (
                <button type="button" onClick={() => setIsConfirming(true)} className={QUIET_BUTTON}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </article>
  )
}

function LoadingReviews() {
  return (
    <div className="rows mt-5 border-y border-line" role="status" aria-live="polite">
      <span className="sr-only">Loading reviews…</span>
      {[62, 44].map((width) => (
        <div key={width} className="space-y-2.5 py-4">
          <div className="h-4 w-32 animate-pulse bg-surface-2" />
          <div className="h-3 animate-pulse bg-surface-2" style={{ width: `${width}%` }} />
        </div>
      ))}
    </div>
  )
}

export function BattleReviews({ battleId }: { battleId: string }) {
  const reviews = useBattleReviews(battleId)
  const showSignIn = useAuthPrompt((state) => state.show)
  const { showError } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const average = averageLabel(reviews.average)

  const save = async (input: BattleReviewInput) => {
    await reviews.save(input)
    setIsEditing(false)
  }

  const remove = (reviewId: string) => {
    reviews.remove(reviewId).catch((failure: unknown) => {
      showError(failureMessage(failure, 'Could not delete the review. Please try again.'))
    })
  }

  return (
    <section aria-labelledby="battle-reviews-heading" data-tour="reviews">
      <div className="section-head">
        <h2 id="battle-reviews-heading">Reviews</h2>
        {reviews.isLoading || reviews.isError ? null : (
          <p className="flex items-baseline gap-3">
            {average ? (
              <span className="flex items-baseline gap-1.5">
                <Star className="h-4 w-4 self-center fill-accent text-accent" aria-hidden="true" />
                <span className="score text-xl text-fg">{average}</span>
                <span className="sr-only">out of 5 on average,</span>
              </span>
            ) : null}
            <span className="tnum text-sm text-fg-subtle">{reviewCountLabel(reviews.total)}</span>
          </p>
        )}
      </div>

      {!reviews.isSignedIn ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface p-4">
          <p className="max-w-measure text-base text-fg-muted">
            Rate the battle and say who took it. Reviews are posted under your username.
          </p>
          <button type="button" onClick={showSignIn} className={OUTLINE_BUTTON}>
            <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
            Sign in to review
          </button>
        </div>
      ) : reviews.isMineLoading ? (
        <div className="h-24 animate-pulse border border-line bg-surface" aria-hidden="true" />
      ) : reviews.myReview && !isEditing ? (
        <ReviewEntry
          review={reviews.myReview}
          isOwn
          isRemoving={reviews.removingId === reviews.myReview.id}
          onEdit={() => setIsEditing(true)}
          onDelete={() => remove(reviews.myReview!.id)}
        />
      ) : (
        <ReviewForm
          key={reviews.myReview?.id ?? 'new'}
          initial={reviews.myReview}
          isSaving={reviews.isSaving}
          onSave={save}
          onCancel={reviews.myReview ? () => setIsEditing(false) : undefined}
        />
      )}

      {reviews.isLoading ? (
        <LoadingReviews />
      ) : reviews.isError ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-4" role="alert">
          <p className="text-sm text-fg-muted">The reviews could not be loaded.</p>
          <button type="button" onClick={reviews.retry} className={OUTLINE_BUTTON}>
            Try again
          </button>
        </div>
      ) : reviews.total === 0 ? (
        <p className="mt-5 border-y border-line py-4 text-sm text-fg-subtle">
          No reviews yet. Be the first to break this one down.
        </p>
      ) : reviews.others.length > 0 ? (
        <ul className="rows mt-5 border-y border-line">
          {reviews.others.map((review) => (
            <li key={review.id}>
              <ReviewEntry
                review={review}
                isOwn={false}
                isRemoving={reviews.removingId === review.id}
                onDelete={reviews.isAdmin ? () => remove(review.id) : undefined}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {reviews.hasMore ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={reviews.showMore}
            disabled={reviews.isLoadingMore}
            aria-busy={reviews.isLoadingMore || undefined}
            className={OUTLINE_BUTTON}
          >
            {reviews.isLoadingMore ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : null}
            {reviews.isLoadingMore ? 'Loading…' : 'Show more'}
          </button>
        </div>
      ) : null}
    </section>
  )
}
