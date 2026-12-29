import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'

import {
  type FeedbackStatus,
  leaguePath,
  type MyFeedbackItem,
} from '@battlerapph/data'
import { SuggestedPicture } from '#/components/emcee/SuggestedPicture'
import { formatShortDate } from '@battlerapph/utils'
import Pagination from '#/components/ui/Pagination'
import { type MyFeedbackFilter, useMyFeedback, type WithdrawOutcome } from '#/hooks/use-my-feedback'
import { useAuthStore } from '#/store/useAuthStore'

export const FILTERS: Array<{ value: MyFeedbackFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

const STATUS_LABEL: Record<FeedbackStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

const STATUS_CLASS: Record<FeedbackStatus, string> = {
  pending: 'bg-warn-soft text-warn',
  approved: 'bg-success-soft text-success',
  rejected: 'bg-destructive-soft text-destructive',
  withdrawn: 'bg-surface-2 text-fg-subtle',
}

const FIELD_LABEL: Record<string, string> = {
  image: 'Avatar',
  alias: 'Alias',
  firstName: 'First name',
  lastName: 'Last name',
  shortDescription: 'Short description',
  longDescription: 'Bio',
  location: 'Location',
  hometown: 'Hometown',
  facebook: 'Facebook',
  instagram: 'Instagram',
  twitter: 'Twitter',
  youtube: 'YouTube',
  spotify: 'Spotify',
  about: 'About',
  phone: 'Phone',
  address: 'Address',
  email: 'Email',
  matchup: 'Matchup',
  facts: 'Facts',
}

const WITHDRAW_ERROR: Record<Exclude<WithdrawOutcome, 'ok'>, string> = {
  not_withdrawable: 'This one was already reviewed, so it can no longer be withdrawn.',
  network_error: 'Could not withdraw it. Check your connection and try again.',
}

const SMALL_BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap px-3 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'

function kindLabel(item: MyFeedbackItem): string {
  const field = item.field ? (FIELD_LABEL[item.field] ?? item.field) : null
  if (item.page === 'verse') return 'Lyric line'
  if (item.page === 'battle') return field ? `Battle · ${field}` : 'Battle transcript'
  if (item.page === 'emcee' && item.field === 'facts') return 'Emcee · Battle history'
  const page =
    item.page === 'location' ? 'Venue' : item.page === 'league' ? 'League' : item.page === 'event'
          ? 'Event'
          : item.page === 'tournament'
            ? 'Tournament'
            : 'Emcee'
  return field ? `${page} · ${field}` : page
}

function targetHref(item: MyFeedbackItem): string | null {
  if (!item.target) return null
  const slug = encodeURIComponent(item.target.slug)
  switch (item.page) {
    case 'emcee':
      return `/emcees/${slug}`
    case 'location':
      return `/locations/${slug}`
    case 'event':
      return `/events/${slug}`
    case 'tournament':
      return `/tournaments/${slug}`
    case 'league':
      return leaguePath({ _id: item.pageId, slug: item.target.slug })
    case 'verse':
      return `/battles/${slug}${item.lineCorrection ? `#${item.lineCorrection.lineAnchor}` : ''}`
    default:
      return `/battles/${slug}`
  }
}

function FeedbackRow({
  item,
  onWithdraw,
}: {
  item: MyFeedbackItem
  onWithdraw: (id: string) => Promise<WithdrawOutcome>
}) {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const href = targetHref(item)

  const confirmWithdraw = async () => {
    setIsWithdrawing(true)
    setError(null)
    const outcome = await onWithdraw(item.id)
    setIsWithdrawing(false)
    setIsConfirming(false)
    if (outcome !== 'ok') setError(WITHDRAW_ERROR[outcome])
  }

  return (
    <li className="border-b border-line py-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span
          className={`inline-flex items-center px-2 py-0.5 text-2xs font-semibold uppercase tracking-label ${STATUS_CLASS[item.status]}`}
        >
          {STATUS_LABEL[item.status]}
        </span>
        <span className="text-sm text-fg-muted">{kindLabel(item)}</span>
        <span className="tnum ml-auto text-sm text-fg-subtle">{formatShortDate(item.createdAt)}</span>
      </div>

      <p className="mt-2 min-w-0 font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
        {item.target && href ? (
          <a
            href={href}
            className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent"
          >
            {item.target.name}
          </a>
        ) : (
          <span className="text-fg-subtle">No longer on the site</span>
        )}
      </p>

      {item.lineCorrection ? (
        <div lang="fil" className="mt-3 space-y-1.5 text-base leading-relaxed">
          <p className="text-fg-subtle line-through decoration-fg-subtle decoration-2 [overflow-wrap:anywhere]">
            <span className="sr-only">Was: </span>
            {item.lineCorrection.original}
          </p>
          <p className="border-l-[3px] border-accent pl-3 text-fg [overflow-wrap:anywhere]">
            <span className="sr-only">Your correction: </span>
            {item.lineCorrection.suggested}
          </p>
        </div>
      ) : item.page === 'emcee' && item.field === 'image' ? (
        <SuggestedPicture content={item.content} name={item.target?.name ?? 'this emcee'} />
      ) : (
        <p className="mt-3 line-clamp-4 whitespace-pre-line text-base leading-relaxed text-fg [overflow-wrap:anywhere]">
          {item.content}
        </p>
      )}

      {item.status === 'pending' ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {isConfirming ? (
            <>
              <span className="text-sm text-fg">Withdraw this? It cannot be undone.</span>
              <button
                type="button"
                onClick={() => void confirmWithdraw()}
                disabled={isWithdrawing}
                aria-busy={isWithdrawing || undefined}
                className={`${SMALL_BUTTON} border border-destructive text-destructive hover:bg-destructive hover:text-destructive-fg`}
              >
                {isWithdrawing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                Yes, withdraw
              </button>
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                disabled={isWithdrawing}
                className={`${SMALL_BUTTON} text-fg-muted hover:text-fg`}
              >
                Keep it
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError(null)
                setIsConfirming(true)
              }}
              className={`${SMALL_BUTTON} -ml-3 text-fg-muted underline decoration-transparent underline-offset-4 hover:text-fg hover:decoration-accent`}
            >
              Withdraw
            </button>
          )}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  )
}

export default function MyFeedbackSection() {
  const userId = useAuthStore((state) => state.userId)
  const feedback = useMyFeedback(userId)
  const headingRef = useRef<HTMLHeadingElement>(null)

  if (!userId) return null

  const goToPage = (targetPage: number) => {
    feedback.setPage(targetPage)
    const heading = headingRef.current
    if (!heading) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    heading.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    heading.focus({ preventScroll: true })
  }

  const emptyMessage =
    feedback.filter === 'all'
      ? 'You have not sent any corrections yet. Press the pen next to a lyric line, Suggest an edit on an emcee’s page, Suggest a correction to an emcee’s battle history or a battle’s lineup, judges or facts, or Suggest a correction on an event, tournament or venue page.'
      : `Nothing ${FILTERS.find((option) => option.value === feedback.filter)?.label.toLowerCase()} right now.`

  return (
    <section className="mt-12" aria-labelledby="my-feedback-heading">
      <div className="section-head">
        <h2 id="my-feedback-heading" ref={headingRef} tabIndex={-1} className="scroll-mt-24 outline-none">
          Your feedback
        </h2>
        {feedback.totalCount > 0 ? (
          <span className="text-sm text-fg-subtle">
            <span className="tnum">{feedback.totalCount}</span>{' '}
            {feedback.filter === 'all' ? 'sent' : 'shown'}
          </span>
        ) : null}
      </div>

      <p className="max-w-measure text-sm leading-normal text-fg-muted">
        Corrections you sent and what happened to them. You can withdraw one while it is still pending.
      </p>

      <div role="group" aria-label="Filter by status" className="mt-4 flex flex-wrap border-b border-line-strong">
        {FILTERS.map((option) => {
          const active = feedback.filter === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => feedback.setFilter(option.value)}
              className={`relative min-h-11 whitespace-nowrap px-3 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] ${
                active ? 'text-fg after:bg-accent' : 'text-fg-muted after:bg-transparent hover:text-fg'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      {feedback.isLoading ? (
        <p role="status" className="flex items-center gap-2 py-6 text-sm text-fg-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading your feedback…
        </p>
      ) : feedback.hasError && feedback.items.length === 0 ? (
        <div className="py-6">
          <p role="alert" className="text-sm text-destructive">
            Could not load your feedback.
          </p>
          <button
            type="button"
            onClick={feedback.retry}
            className={`${SMALL_BUTTON} -ml-3 text-fg underline decoration-transparent underline-offset-4 hover:decoration-accent`}
          >
            Try again
          </button>
        </div>
      ) : feedback.items.length === 0 ? (
        <p className="py-6 text-sm text-fg-muted">{emptyMessage}</p>
      ) : (
        <>
          <ul
            role="list"
            aria-busy={feedback.isChangingPage || undefined}
            className={`list-none transition-opacity duration-[--dur-fast] ease-out ${feedback.isChangingPage ? 'opacity-50' : ''}`}
          >
            {feedback.items.map((item) => (
              <FeedbackRow key={item.id} item={item} onWithdraw={feedback.withdraw} />
            ))}
          </ul>
          {feedback.hasError ? (
            <p role="alert" className="py-3 text-sm text-destructive">
              Could not load that page. Check your connection and try again.
            </p>
          ) : null}
          <div className="mt-6">
            <Pagination
              page={feedback.page}
              totalPages={feedback.totalPages}
              total={feedback.totalCount}
              unit={['item', 'items']}
              renderLink={(targetPage, children) => (
                <button
                  type="button"
                  onClick={() => goToPage(targetPage)}
                  disabled={feedback.isChangingPage}
                  className="disabled:cursor-wait disabled:opacity-50"
                >
                  {children}
                </button>
              )}
            />
          </div>
        </>
      )}
    </section>
  )
}
