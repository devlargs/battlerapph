import { useEffect } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'

function FallbackFrame({
  eyebrow,
  title,
  body,
  children,
}: {
  eyebrow: string
  title: string
  body: string
  children?: ReactNode
}) {
  return (
    <section className="shell py-20 sm:py-28">
      <div className="max-w-xl">
        <p className="label text-accent">{eyebrow}</p>
        <h1 className="mt-3 border-b-2 border-accent pb-4 font-display text-display-s text-fg">
          {title}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-fg-muted">{body}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {children}
          <Link
            to="/"
            className="whitespace-nowrap border border-line-strong px-4 py-2.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}

export function NotFoundPage() {
  return (
    <FallbackFrame
      eyebrow="404"
      title="Page not found"
      body="We couldn’t find that page. The battle, emcee, event or venue may have moved or never existed."
    />
  )
}

export function ErrorPage({ onRetry }: { onRetry: () => void }) {
  return (
    <FallbackFrame
      eyebrow="Something went wrong"
      title="This page didn’t load"
      body="The archive is having trouble right now. Give it a moment and try again."
    >
      <button
        type="button"
        onClick={onRetry}
        className="whitespace-nowrap border border-accent-line bg-accent-soft px-4 py-2.5 text-2xs font-black uppercase tracking-label text-accent transition-colors hover:bg-accent hover:text-accent-fg"
      >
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
