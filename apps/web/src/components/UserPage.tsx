import { Link } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import { USER_FEEDBACK_PAGE_SIZE, type UserFeedback } from '@battlerapph/data'

import { FeedbackEntry } from '#/components/feedback/FeedbackEntry'
import Pagination from '#/components/ui/Pagination'
import { EmptyState } from '#/components/ui/state'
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
          ? 'Your feedback is private, so visitors see an empty page here. Turn on “Show my feedback publicly” in your preferences to share it.'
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

export default function UserPage({ user, page }: { user: UserFeedback; page: number }) {
  const ownUsername = useAuthStore((state) => state.user?.username)
  const isOwn = ownUsername === user.username
  const totalPages = Math.max(1, Math.ceil(user.totalCount / USER_FEEDBACK_PAGE_SIZE))

  return (
    <div className="pb-16">
      <header className="border-b-[3px] border-fg">
        <div className="shell pb-8 pt-8 sm:pb-10 sm:pt-12">
          <p className="strap">User</p>
          <h1 className="mt-3 min-w-0 font-display text-display-s uppercase text-fg [overflow-wrap:anywhere]">
            {user.username}
          </h1>
          {user.isPublic && user.totalCount > 0 ? (
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="label">Sent</dt>
                <dd className="score mt-1 text-3xl text-fg">{user.totalCount.toLocaleString('en-US')}</dd>
              </div>
              <div>
                <dt className="label">Approved</dt>
                <dd className="score mt-1 text-3xl text-fg">{user.approvedCount.toLocaleString('en-US')}</dd>
              </div>
              <div>
                <dt className="label">Rejected</dt>
                <dd className="score mt-1 text-3xl text-fg">{user.rejectedCount.toLocaleString('en-US')}</dd>
              </div>
            </dl>
          ) : null}
        </div>
      </header>

      <section className="shell pt-10" aria-labelledby="user-feedback-heading">
        <div className="max-w-3xl">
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
                <li key={item.id} className="border-b border-line py-5 first:pt-0">
                  <FeedbackEntry
                    item={item}
                    correctionLabel="Correction"
                    picture={<p className="mt-3 text-base text-fg-muted">Suggested a new picture.</p>}
                  />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={user.totalCount}
              unit={['item', 'items']}
              renderLink={(targetPage, children) => (
                <Link
                  to="/user/$username"
                  params={{ username: user.username.toLowerCase() }}
                  search={{ page: targetPage }}
                  activeOptions={{ exact: true }}
                >
                  {children}
                </Link>
              )}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
