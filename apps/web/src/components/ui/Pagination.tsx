import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { pageWindow } from '#/lib/page-window'

const CONTROL =
  'inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out sm:h-10 sm:min-w-10'

const PAGE_CELL =
  'score inline-flex h-11 min-w-9 items-center justify-center px-1.5 text-lg sm:h-10 sm:min-w-10'

function PageLink({
  target,
  current,
  renderLink,
}: {
  target: number
  current: number
  renderLink: (targetPage: number, children: ReactNode) => ReactNode
}) {
  if (target === current) {
    return (
      <span aria-current="page" className={`${PAGE_CELL} bg-fg text-fg-inverse`}>
        <span className="sr-only">Page </span>
        {target}
      </span>
    )
  }
  return renderLink(
    target,
    <span className={`${PAGE_CELL} text-fg transition-colors duration-[--dur-fast] hover:bg-fg hover:text-fg-inverse`}>
      <span className="sr-only">Page </span>
      {target}
    </span>,
  )
}

export default function Pagination({
  page,
  totalPages,
  total,
  unit,
  renderLink,
}: {
  page: number
  totalPages: number
  total: number
  unit: [singular: string, plural: string]
  renderLink: (targetPage: number, children: ReactNode) => ReactNode
}) {
  if (totalPages <= 1) return null

  const items = pageWindow(page, totalPages)
  const leavesPagesOut = items.includes('gap')

  return (
    <nav aria-label="Pagination" className="border-t-[3px] border-fg pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="tnum text-xs uppercase tracking-label text-fg-muted">
          {total.toLocaleString()} {total === 1 ? unit[0] : unit[1]}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {page <= 1 ? (
            <span
              aria-disabled="true"
              className={`${CONTROL} cursor-not-allowed text-fg-subtle opacity-50`}
            >
              Prev
            </span>
          ) : (
            renderLink(
              page - 1,
              <span className={`${CONTROL} text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse`}>
                Prev
              </span>,
            )
          )}

          <ol className="order-first flex w-full items-center gap-1 sm:order-none sm:w-auto">
            {items.map((item, index) =>
              item === 'gap' ? (
                <li key={`gap-${index}`} aria-hidden="true" className="px-0.5 text-fg-subtle">
                  …
                </li>
              ) : (
                <li key={item}>
                  <PageLink target={item} current={page} renderLink={renderLink} />
                </li>
              ),
            )}
          </ol>

          {page >= totalPages ? (
            <span
              aria-disabled="true"
              className={`${CONTROL} cursor-not-allowed text-fg-subtle opacity-50`}
            >
              Next
            </span>
          ) : (
            renderLink(
              page + 1,
              <span className={`${CONTROL} text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse`}>
                Next
              </span>,
            )
          )}
        </div>
      </div>

      {leavesPagesOut ? (
        <details key={page} className="group mt-3">
          <summary className="label inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-fg-muted transition-colors hover:text-fg">
            All pages
            <ChevronDown className="h-3.5 w-3.5 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1 pt-2">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((target) => (
              <li key={target}>
                <PageLink target={target} current={page} renderLink={renderLink} />
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </nav>
  )
}
