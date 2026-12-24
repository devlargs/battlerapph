import type { ReactNode } from 'react'
import { EventDate } from '#/components/ui/EventDate'

export const TEXT_PAGE_LINK =
  'text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent'

type TextPageProps = {
  strap?: string
  title: string
  intro: ReactNode
  lastUpdated?: string
  children: ReactNode
}

export function TextPage({ strap, title, intro, lastUpdated, children }: TextPageProps) {
  return (
    <article className="shell py-12 sm:py-20">
      <div className="max-w-measure">
        {strap ? <p className="strap mb-4">{strap}</p> : null}
        <h1 className="font-display text-display-s uppercase text-fg">{title}</h1>
        <div className="mt-6 border-b border-line-strong pb-8">
          <p className="text-lg leading-[1.75] text-fg-muted">{intro}</p>
          {lastUpdated ? (
            <p className="mt-4 text-sm text-fg-subtle">
              Last updated <EventDate value={lastUpdated} />
            </p>
          ) : null}
        </div>
        {children}
      </div>
    </article>
  )
}

export function TextSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold leading-snug text-fg">{heading}</h2>
      <div className="mt-3 space-y-3 text-base leading-[1.75] text-fg-muted">{children}</div>
    </section>
  )
}
