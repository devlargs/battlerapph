import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import {
  USER_ANNOTATIONS_PAGE_SIZE,
  USER_FEEDBACK_PAGE_SIZE,
  type UserAnnotations,
  type UserFeedback,
} from '@battlerapph/data'
import { accountInitials } from '@battlerapph/utils'

import { AnnotationEntry } from '#/components/feedback/AnnotationEntry'
import { FeedbackEntry } from '#/components/feedback/FeedbackEntry'
import Pagination from '#/components/ui/Pagination'
import { UserAvatar } from '#/components/ui/UserAvatar'
import { EmptyState } from '#/components/ui/state'
import { VoteButtons } from '#/components/votes/VoteButtons'
import { useContributionVotes } from '#/hooks/use-contribution-votes'
import { formatProps, type UserPageSearch } from '#/lib/user-page'
import { useAuthStore } from '#/store/useAuthStore'

const ACTION =
  'mt-2 inline-flex min-h-11 items-center whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px'

function PrivateNotice({ username, isOwn }: { username: string; isOwn: boolean }) {
  return (
    <div className="flex flex-col items-start gap-2.5 border border-line bg-surface bg-[image:var(--hatch)] px-5 py-8 sm:px-6">
      <Lock className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
      <p className="font-display text-2xl font-bold uppercase leading-none text-fg">
        {isOwn ? 'Only you know what you sent' : 'This feedback is private'}
      </p>
      <p className="max-w-measure text-sm leading-normal text-fg-muted [overflow-wrap:anywhere]">
        {isOwn
          ? 'Your feedback is private, so visitors do not see it here. Turn on “Show my feedback publicly” in your preferences to share it.'
          : `${username} keeps their feedback private.`}
      </p>
      {isOwn ? (
        <Link to="/account/preferences" className={ACTION}>
          Privacy settings
        </Link>
      ) : null}
    </div>
  )
}

const LIST_ITEM = 'border-b border-line py-5 first:pt-0'

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="score mt-1 text-3xl text-fg">{value}</dd>
    </div>
  )
}

export default function UserPage({
  user,
  annotations,
  search,
  onVoted,
}: {
  user: UserFeedback
  annotations: UserAnnotations
  search: UserPageSearch
  onVoted: () => void
}) {
  const ownUsername = useAuthStore((state) => state.user?.username)
  const isOwn = ownUsername === user.username
  const voting = useContributionVotes(
    [...annotations.items, ...user.items].map((item) => item.id),
    { onSaved: onVoted },
  )

  const renderPageLink = (list: keyof UserPageSearch, hash: string) => (targetPage: number, children: ReactNode) => (
    <Link
      to="/user/$username"
      params={{ username: user.username.toLowerCase() }}
      search={{ ...search, [list]: targetPage }}
      hash={hash}
      activeOptions={{ exact: true }}
    >
      {children}
    </Link>
  )

  return (
    <div className="pb-16">
      <header className="border-b-[3px] border-fg">
        <div className="shell pb-8 pt-8 sm:pb-10 sm:pt-12">
          <div className="flex items-center gap-4 sm:gap-6">
            <UserAvatar
              size="large"
              image={user.image}
              // The email is never public, so a user without names falls back to the username.
              initials={accountInitials({ firstName: user.firstName, lastName: user.lastName, email: user.username })}
            />
            <div className="min-w-0">
              <p className="strap">User</p>
              <h1 className="mt-3 min-w-0 font-display text-display-s normal-case text-fg [overflow-wrap:anywhere]">
                {user.username}
              </h1>
            </div>
          </div>
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
            <Stat label="Props" value={formatProps(user.props)} />
            <Stat label="Annotations" value={annotations.totalCount.toLocaleString('en-US')} />
            {user.isPublic && user.totalCount > 0 ? (
              <>
                <Stat label="Feedback sent" value={user.totalCount.toLocaleString('en-US')} />
                <Stat label="Approved" value={user.approvedCount.toLocaleString('en-US')} />
                <Stat label="Rejected" value={user.rejectedCount.toLocaleString('en-US')} />
              </>
            ) : null}
          </dl>
          <p className="mt-4 max-w-measure text-sm leading-normal text-fg-subtle">
            Props are likes minus dislikes from other users on everything listed here.
          </p>
        </div>
      </header>

      <div className="shell grid gap-x-12 gap-y-12 pt-10 lg:grid-cols-2">
        <section id="annotations" className="min-w-0 scroll-mt-24" aria-labelledby="user-annotations-heading">
          <div className="section-head">
            <h2 id="user-annotations-heading">Annotations</h2>
          </div>

          {annotations.items.length === 0 ? (
            <EmptyState
              title={annotations.totalCount === 0 ? 'No annotations yet' : 'Nothing on this page'}
              hint={
                annotations.totalCount === 0
                  ? 'Lines this user explains in watch mode show up here.'
                  : 'This user’s annotations end on an earlier page.'
              }
            />
          ) : (
            <ul role="list" className="list-none">
              {annotations.items.map((item) => (
                <li key={item.id} className={LIST_ITEM}>
                  <AnnotationEntry item={item} />
                  <VoteButtons id={item.id} subject="annotation" isOwn={isOwn} voting={voting} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <Pagination
              page={search.annotations}
              totalPages={Math.max(1, Math.ceil(annotations.totalCount / USER_ANNOTATIONS_PAGE_SIZE))}
              total={annotations.totalCount}
              unit={['annotation', 'annotations']}
              renderLink={renderPageLink('annotations', 'annotations')}
            />
          </div>
        </section>

        <section id="feedback" className="min-w-0 scroll-mt-24" aria-labelledby="user-feedback-heading">
          <div className="section-head">
            <h2 id="user-feedback-heading">Feedback</h2>
          </div>

          {!user.isPublic ? (
            <PrivateNotice username={user.username} isOwn={isOwn} />
          ) : user.items.length === 0 ? (
            <EmptyState
              title={user.totalCount === 0 ? 'No feedback yet' : 'Nothing on this page'}
              hint={
                user.totalCount === 0
                  ? 'Corrections and suggestions show up here once they are sent.'
                  : 'This user’s feedback ends on an earlier page.'
              }
            />
          ) : (
            <ul role="list" className="list-none">
              {user.items.map((item) => (
                <li key={item.id} className={LIST_ITEM}>
                  <FeedbackEntry
                    item={item}
                    correctionLabel="Correction"
                    picture={<p className="mt-3 text-base text-fg-muted">Suggested a new picture.</p>}
                  />
                  <VoteButtons id={item.id} subject="feedback" isOwn={isOwn} voting={voting} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <Pagination
              page={search.page}
              totalPages={Math.max(1, Math.ceil(user.totalCount / USER_FEEDBACK_PAGE_SIZE))}
              total={user.totalCount}
              unit={['item', 'items']}
              renderLink={renderPageLink('page', 'feedback')}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
