import { useEffect, useState } from 'react'
import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { Coffee, X } from 'lucide-react'
import AuthOverlay from '#/components/auth/AuthOverlay'
import Navigation from '#/components/Navigation'
import { useAppAuth } from '#/hooks/useAppAuth'
import { useAppNavigate, useNormalizedPath } from '#/hooks/use-app-navigate'

type ModalId = 'about' | 'contact' | 'terms' | 'privacy' | null

const FOOTER_BROWSE = [
  { to: '/emcees', label: 'Emcees' },
  { to: '/battles', label: 'Battles' },
  { to: '/events', label: 'Events' },
  { to: '/locations', label: 'Venues' },
  { to: '/stats', label: 'Stats' },
  { to: '/blog', label: 'Blog' },
] as const

const MODAL_COPY: Record<
  Exclude<ModalId, null>,
  { title: string; body: Array<string>; callout?: string }
> = {
  about: {
    title: 'About the archive',
    body: [
      'Battle Rap PH is an independent, community-maintained archive of Philippine battle rap — transcripts, multi-syllabic rhyme scheme breakdowns, annotations, and career records.',
      'Transcriptions and corrections are contributed by listeners. Nothing here is official, and every entry can be corrected by anyone with an account.',
    ],
  },
  contact: {
    title: 'Submissions & contact',
    body: [
      'Corrections are submitted directly on any battle transcript — open a battle, click a line, and send a correction. Approved fixes are credited on the contributor board.',
      'For anything else, email us.',
    ],
    callout: 'submissions@battlerapph.com',
  },
  terms: {
    title: 'Terms & conditions',
    body: [
      'This archive exists for educational, academic, and non-commercial linguistic analysis.',
      'Battle Rap PH claims no ownership of any performance audio, video recording, or lyric. All raps, lyrics, and league trademarks belong to their respective creators and owners.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    body: [
      'We do not sell tracking profiles and we do not run advertising cookies.',
      'Accounts store an email address and a display name, used only to attribute your contributions.',
    ],
  },
}

const FOOTER_LINKS: Array<{ id: Exclude<ModalId, null>; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Submissions' },
  { id: 'terms', label: 'Terms' },
  { id: 'privacy', label: 'Privacy' },
]

export default function AppShell() {
  const onNavigate = useAppNavigate()
  const currentPath = useNormalizedPath()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isWatchMode = /\/battles\/[^/]+\/watch\/?$/.test(pathname)
  const { navUser, handleLogout } = useAppAuth()
  const [activeModal, setActiveModal] = useState<ModalId>(null)
  const [authOpen, setAuthOpen] = useState(false)

  useEffect(() => {
    if (isWatchMode) return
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

  // Escape closes the legal modals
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
        <Outlet />
        <AuthOverlay isOpen={authOpen} onClose={() => setAuthOpen(false)} />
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
        onLoginClick={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Ft5 · Statement footer */}
      <footer className="mt-auto border-t border-line-strong bg-bg-inset">
        <div className="shell py-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              <p className="inline-block border-b-2 border-accent pb-2 font-display text-display-s text-fg">
                Battle Rap PH
              </p>
              <p className="mt-4 max-w-measure text-sm leading-normal text-fg-muted">
                An independent archive of Philippine battle rap — transcripts,
                rhyme scheme breakdowns, and career records, contributed and
                corrected by listeners.
              </p>
              <p className="mt-4 max-w-measure text-xs leading-normal text-fg-subtle">
                All raps, lyrics, and league trademarks belong to their
                respective creators and owners. Hosted for educational analysis
                and historical research.
              </p>
            </div>

            <div className="flex flex-col items-start gap-6 lg:items-end">
              {/* Stats and Blog live here now that they are off the primary
                  nav — the routes are unchanged, just less prominent. */}
              <nav
                aria-label="Browse"
                className="flex flex-wrap gap-x-5 gap-y-2 lg:justify-end"
              >
                {FOOTER_BROWSE.map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    className="whitespace-nowrap text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:text-accent"
                  >
                    {label}
                  </Link>
                ))}
              </nav>

              <a
                href="https://ko-fi.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-accent-line bg-accent-soft px-4 py-2.5 text-2xs font-black uppercase tracking-label text-accent transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg"
              >
                <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />
                Support on Ko-fi
              </a>

              <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
                {FOOTER_LINKS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveModal(id)}
                    className="whitespace-nowrap text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:text-accent"
                  >
                    {label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="label text-fg-subtle">
              © {new Date().getFullYear()} Battle Rap PH
            </p>
            <p className="label text-fg-subtle">Community archive · Non-commercial</p>
          </div>
        </div>
      </footer>

      <AuthOverlay isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setActiveModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modal.title}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border border-line-strong bg-surface p-6 shadow-lg sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border border-line text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h2 className="max-w-[calc(100%-3rem)] font-display text-2xl text-fg">
              {modal.title}
            </h2>
            <div className="mt-5 space-y-3 border-t border-line pt-5">
              {modal.body.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-normal text-fg-muted">
                  {paragraph}
                </p>
              ))}
              {modal.callout ? (
                <p className="tnum border border-line bg-bg-inset px-3 py-2 text-sm text-accent">
                  {modal.callout}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
