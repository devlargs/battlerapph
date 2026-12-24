import { Suspense, lazy, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { Coffee, X } from 'lucide-react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import Navigation from '#/components/Navigation'
import { useAppAuth } from '#/hooks/useAppAuth'
import { useHideResultsAccountSync } from '#/hooks/use-hide-results'
import { useAppNavigate, useNormalizedPath } from '#/hooks/use-app-navigate'

const AuthOverlay = lazy(() => import('#/components/auth/AuthOverlay'))
const ContactForm = lazy(() => import('#/components/ContactForm'))

type ModalId = 'about' | 'contact' | null

const FOOTER_BROWSE = [
  { to: '/emcees', label: 'Emcees' },
  { to: '/battles', label: 'Battles' },
  { to: '/events', label: 'Events' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/locations', label: 'Venues' },
] as const

const MODAL_COPY: Record<
  Exclude<ModalId, null>,
  { title: string; body: Array<string>; contactForm?: boolean }
> = {
  about: {
    title: 'About the archive',
    body: [
      'Battle Rap PH is an independent, community-maintained archive of Philippine battle rap: transcripts, multi-syllabic rhyme scheme breakdowns, annotations, and career records.',
      'Transcriptions, corrections and annotations are contributed by listeners. Nothing here is official.',
    ],
  },
  contact: {
    title: 'Submissions & contact',
    body: [
      'Spot a wrong bar in a transcript? Open the battle, press the pen next to the line, and send a correction. An admin reviews every correction before it goes live.',
      'For anything else (a missing battle, a takedown request, a question), send us a message below. It goes straight to the admins.',
    ],
    contactForm: true,
  },
}

const FOOTER_DIALOGS: Array<{ id: Exclude<ModalId, null>; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Submissions' },
]

const FOOTER_PAGES = [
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
  const [activeModal, setActiveModal] = useState<ModalId>(null)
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

  useEffect(() => {
    if (!activeModal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeModal])

  if (isWatchMode) {
    return (
      <div className="keep-dark fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col overflow-hidden">
        <main className="flex min-h-0 w-full flex-1 flex-col">{children ?? <Outlet />}</main>
        {authOverlay}
      </div>
    )
  }

  const modal = activeModal ? MODAL_COPY[activeModal] : null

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
                href="https://ko-fi.com"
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
                {FOOTER_BROWSE.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className={FOOTER_LINK_CLASS}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Footer" className="min-w-0">
              <p className="label text-fg-subtle">The archive</p>
              <ul className="mt-4 flex flex-col items-start gap-2.5">
                {FOOTER_DIALOGS.map(({ id, label }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setActiveModal(id)}
                      className={FOOTER_LINK_CLASS}
                    >
                      {label}
                    </button>
                  </li>
                ))}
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

      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-overlay sm:items-center sm:p-4 animate-in fade-in duration-150"
          onClick={() => setActiveModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modal.title}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-[3px] border-fg bg-surface p-6 sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border border-line text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h2 className="max-w-[calc(100%-3rem)] font-display text-3xl uppercase text-fg">
              {modal.title}
            </h2>
            <div className="mt-5 space-y-3 border-t border-line pt-5">
              {modal.body.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-normal text-fg-muted">
                  {paragraph}
                </p>
              ))}
              {modal.contactForm ? (
                <div className="pt-2">
                  <Suspense fallback={null}>
                    <ContactForm />
                  </Suspense>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
