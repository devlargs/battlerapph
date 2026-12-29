import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Loader2 } from 'lucide-react'

import { SUBMIT_BUTTON } from '#/components/auth/field'
import { useAuthPrompt } from '#/store/useAuthPrompt'

export function AccountPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div className="shell py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Home
        </Link>

        <header className="mt-4 pb-2">
          <p className="strap">Account</p>
          <h1 className="mt-3 font-display text-display-s uppercase text-fg">{title}</h1>
          <p className="mt-4 max-w-measure text-base leading-normal text-fg-muted">{intro}</p>
        </header>

        {children}
      </div>
    </div>
  )
}

export function LoadingAccount() {
  return (
    <p role="status" className="mt-12 flex items-center gap-2 text-sm text-fg-muted">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      Loading your account…
    </p>
  )
}

export function AccountFailed() {
  return (
    <p role="alert" className="mt-12 text-sm text-destructive">
      Could not load your account. Reload the page to try again.
    </p>
  )
}

export function LogInButton() {
  const showAuth = useAuthPrompt((state) => state.show)
  return (
    <button type="button" onClick={showAuth} className={`${SUBMIT_BUTTON} sm:w-auto`}>
      Log in
    </button>
  )
}
