import { Suspense, lazy, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { Coffee } from 'lucide-react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import Navigation from '#/components/Navigation'
import { KOFI_URL } from '#/config/site'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  LOCATIONS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from '#/lib/list-search-params'
import { useAppAuth } from '#/hooks/useAppAuth'
import { useHideResultsAccountSync } from '#/hooks/use-hide-results'
import { useAppNavigate, useNormalizedPath } from '#/hooks/use-app-navigate'

const AuthOverlay = lazy(() => import('#/components/auth/AuthOverlay'))

const FOOTER_BROWSE = [
  { to: '/emcees', search: EMCEES_SEARCH_DEFAULTS, label: 'Emcees' },
  { to: '/battles', search: BATTLES_SEARCH_DEFAULTS, label: 'Battles' },
  { to: '/events', search: EVENTS_SEARCH_DEFAULTS, label: 'Events' },
  { to: '/tournaments', search: TOURNAMENTS_SEARCH_DEFAULTS, label: 'Tournaments' },
  { to: '/locations', search: LOCATIONS_SEARCH_DEFAULTS, label: 'Venues' },
  { to: '/leagues', search: {}, label: 'Leagues' },
] as const

const FOOTER_PAGES = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/terms', label: 'Terms' },
  { to: '/privacy', label: 'Privacy' },
] as const

const FOOTER_LINK_CLASS =
  'whitespace-nowrap text-base text-fg-muted underline decoration-transparent underline-offset-4 transition-colors hover:text-fg hover:decoration-accent'

export default function AppShell({ children }: { children?: ReactNode }) {
  const onNavigate = useAppNavigate()
  const currentPath = useNormalizedPath()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isWatchMode = /\/battles\/[^/]+\/watch\/?$/.test(pathname)
  const { navUser, handleLogout } = useAppAuth()
  useHideResultsAccountSync()
  const authOpen = useAuthPrompt((state) => state.isOpen)
  const showAuth = useAuthPrompt((state) => state.show)
  const hideAuth = useAuthPrompt((state) => state.hide)
  const [authRequested, setAuthRequested] = useState(false)
  if (authOpen && !authRequested) setAuthRequested(true)

  const authOverlay = authRequested ? (
    <Suspense fallback={null}>
      <AuthOverlay isOpen={authOpen} onClose={hideAuth} />
    </Suspense>
  ) : null

  useEffect(() => {
    if (isWatchMode || window.location.hash) return
    window.scrollTo(0, 0)
  }, [currentPath, isWatchMode])

  useEffect(() => {
    if (!isWatchMode) return

    const html = document.documentElement
    const body = document.body
    html.classList.add('battlerap-watch-mode')
    body.classList.add('battlerap-watch-mode')

    return () => {
      html.classList.remove('battlerap-watch-mode')
      body.classList.remove('battlerap-watch-mode')
    }
  }, [isWatchMode])

  if (isWatchMode) {
    return (
      <div className="keep-dark fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col overflow-hidden">
        <main className="flex min-h-0 w-full flex-1 flex-col">{children ?? <Outlet />}</main>
        {authOverlay}
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <Navigation
        currentPath={currentPath}
        onNavigate={onNavigate}
        user={navUser}
        onLoginClick={showAuth}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {children ?? <Outlet />}
      </main>

      <footer className="mt-auto border-t-[3px] border-fg bg-bg-inset">
        <div className="shell py-10 sm:py-14">
          <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))]">
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-display text-4xl font-extrabold uppercase leading-none text-fg">
                Battle Rap
                <span className="bg-accent px-2 pb-0.5 pt-1 leading-none text-accent-fg">PH</span>
              </p>
              <p className="mt-5 max-w-[46ch] text-sm leading-normal text-fg-muted">
                Battle Rap Philippines, an independent archive: transcripts,
                rhyme scheme breakdowns, and career records, contributed and
                corrected by listeners.
              </p>
              <a
                href={KOFI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-line-strong px-3.5 py-2 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-accent hover:bg-accent hover:text-accent-fg"
              >
                <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />
                Support on Ko-fi
              </a>
            </div>

            <nav aria-label="Browse" className="min-w-0">
              <p className="label text-fg-subtle">Browse</p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {FOOTER_BROWSE.map(({ to, search, label }) => (
                  <li key={to}>
                    <Link to={to} search={search} className={FOOTER_LINK_CLASS}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Footer" className="min-w-0">
              <p className="label text-fg-subtle">The archive</p>
              <ul className="mt-4 flex flex-col items-start gap-2.5">
                {FOOTER_PAGES.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className={FOOTER_LINK_CLASS}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-12 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-fg-subtle">
              © {new Date().getFullYear()} Battle Rap PH · Community archive, non-commercial
            </p>
            <p className="max-w-[60ch] text-xs text-fg-subtle">
              Raps, lyrics and league trademarks belong to their creators and owners.
            </p>
          </div>
        </div>
      </footer>

      {authOverlay}
    </div>
  )
}
