import { useEffect, useRef, useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'

import { UserAvatar } from '#/components/ui/UserAvatar'

export const ACCOUNT_LINKS = [
  { to: '/account/settings', label: 'Account Settings' },
  { to: '/account/preferences', label: 'Preferences' },
  { to: '/account/feedbacks', label: 'Feedbacks' },
] as const

type AccountMenuProps = {
  image: string | null
  initials: string
  onFollow: () => void
}

export function AccountMenu({ image, initials, onFollow }: AccountMenuProps) {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => setIsOpen(false), [pathname])

  useEffect(() => {
    if (!isOpen) return
    const closeOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Account menu"
        aria-expanded={isOpen}
        aria-controls="account-menu"
        className={`group flex shrink-0 rounded-full ${isOpen ? 'ring-2 ring-accent' : ''}`}
      >
        <UserAvatar image={image} initials={initials} />
      </button>

      {isOpen ? (
        <nav
          id="account-menu"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+0.625rem)] z-50 w-56 border border-t-[3px] border-line-strong border-t-fg bg-bg shadow-md animate-in fade-in duration-150 motion-reduce:animate-none"
        >
          <ul className="list-none">
            {ACCOUNT_LINKS.map(({ to, label }) => (
              <li key={to} className="border-line [&:not(:first-child)]:border-t">
                <Link
                  to={to}
                  onClick={() => {
                    setIsOpen(false)
                    onFollow()
                  }}
                  className="flex min-h-11 items-center whitespace-nowrap border-l-[3px] px-3.5 font-display text-lg font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out active:bg-surface-2"
                  activeProps={{ className: 'border-accent bg-accent-soft text-fg' }}
                  inactiveProps={{ className: 'border-transparent text-fg-muted hover:bg-surface hover:text-fg' }}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  )
}
