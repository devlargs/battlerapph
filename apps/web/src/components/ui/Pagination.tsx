import type { ReactNode } from 'react'

const CONTROL =
  'inline-flex h-11 min-w-11 items-center justify-center whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out sm:h-10 sm:min-w-10'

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

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-fg pt-4"
    >
      <span className="tnum text-xs uppercase tracking-label text-fg-muted">
        {total.toLocaleString()} {total === 1 ? unit[0] : unit[1]}
      </span>

      <div className="flex items-center gap-2">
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

        <span className="score inline-flex h-11 min-w-11 items-center justify-center bg-fg px-3 text-lg text-fg-inverse sm:h-10" aria-current="page">
          {page}<span className="px-1 text-fg-inverse/60">/</span>{totalPages}
        </span>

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
    </nav>
  )
}
