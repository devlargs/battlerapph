import { useEffect } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  LOCATIONS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from '#/lib/list-search-params'

const ARCHIVE_LINKS = [
  { to: '/battles', search: BATTLES_SEARCH_DEFAULTS, label: 'Battles' },
  { to: '/emcees', search: EMCEES_SEARCH_DEFAULTS, label: 'Emcees' },
  { to: '/events', search: EVENTS_SEARCH_DEFAULTS, label: 'Events' },
  { to: '/tournaments', search: TOURNAMENTS_SEARCH_DEFAULTS, label: 'Tournaments' },
  { to: '/locations', search: LOCATIONS_SEARCH_DEFAULTS, label: 'Venues' },
] as const

const PRIMARY_ACTION =
  'inline-flex h-11 items-center whitespace-nowrap bg-fg px-5 font-display text-lg font-bold uppercase tracking-[0.04em] text-fg-inverse transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg active:translate-y-px'

const SECONDARY_ACTION =
  'inline-flex h-11 items-center whitespace-nowrap border border-line-strong px-5 font-display text-lg font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg active:translate-y-px'

function FallbackFrame({
  code,
  title,
  body,
  children,
}: {
  code: string
  title: string
  body: string
  children?: ReactNode
}) {
  return (
    <section className="shell py-14 sm:py-24">
      <div className="max-w-2xl">
        <p className="strap strap-accent">{code}</p>
        <h1 className="mt-4 font-display text-display uppercase text-fg">{title}</h1>
        <p className="mt-5 max-w-measure text-lg leading-normal text-fg-muted">{body}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {children}
          <Link to="/" className={children ? SECONDARY_ACTION : PRIMARY_ACTION}>
            Back to home
          </Link>
        </div>

        <nav aria-label="Keep browsing" className="mt-14 border-t-[3px] border-fg pt-3">
          <p className="font-display text-xl font-bold uppercase text-fg">Keep browsing</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
            {ARCHIVE_LINKS.map(({ to, search, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  search={search}
                  className="wiki inline-flex min-h-11 items-center whitespace-nowrap text-base text-fg-muted"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}

export function NotFoundPage() {
  return (
    <FallbackFrame
      code="404 · No signal"
      title="Page not found"
      body="We couldn’t find that page. The battle, emcee, event or venue may have moved or never existed."
    />
  )
}

export function ErrorPage({ onRetry }: { onRetry: () => void }) {
  return (
    <FallbackFrame
      code="Feed dropped"
      title="This page didn’t load"
      body="The archive is having trouble right now. Give it a moment and try again."
    >
      <button type="button" onClick={onRetry} className={PRIMARY_ACTION}>
        Try again
      </button>
    </FallbackFrame>
  )
}

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <ErrorPage
      onRetry={() => {
        void router.invalidate().then(reset)
      }}
    />
  )
}
