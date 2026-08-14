import type { ReactNode } from 'react'

const CONTROL =
  'whitespace-nowrap border border-line px-3 py-1.5 text-2xs font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out'

/**
 * Shared pager. The caller supplies the actual <Link> via `renderLink` so each
 * route keeps its own type-checked search params.
 */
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
      className="flex flex-wrap items-center justify-between gap-3 border-t border-line-strong pt-5"
    >
      <span className="tnum text-2xs uppercase tracking-label text-fg-muted">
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
            <span className={`${CONTROL} text-fg hover:border-accent hover:text-accent`}>
              Prev
            </span>,
          )
        )}

        <span className="tnum px-1 text-2xs uppercase tracking-label text-fg-muted">
          {page} / {totalPages}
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
            <span className={`${CONTROL} text-fg hover:border-accent hover:text-accent`}>
              Next
            </span>,
          )
        )}
      </div>
    </nav>
  )
}
