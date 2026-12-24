import { Link } from '@tanstack/react-router'
import { BATTLES_SEARCH_DEFAULTS, EVENTS_SEARCH_DEFAULTS } from '#/lib/list-search-params'

const CRUMB_LINK = 'inline-flex min-h-11 items-center whitespace-nowrap transition-colors hover:text-fg'

export function BattleBreadcrumb({
  title,
  event,
}: {
  title: string
  event: { handle: string; name: string } | null
}) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="label flex min-h-11 flex-wrap items-center gap-x-2 text-fg-muted">
        <li>
          <Link to="/" className={CRUMB_LINK}>
            Home
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        {event ? (
          <>
            <li>
              <Link to="/events" search={EVENTS_SEARCH_DEFAULTS} className={CRUMB_LINK}>
                Events
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/events/$eventId" params={{ eventId: event.handle }} className={CRUMB_LINK}>
                {event.name}
              </Link>
            </li>
          </>
        ) : (
          <li>
            <Link
              to="/battles"
              search={BATTLES_SEARCH_DEFAULTS}
              activeOptions={{ exact: true }}
              className={CRUMB_LINK}
            >
              Battles
            </Link>
          </li>
        )}
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="min-w-0 text-fg [overflow-wrap:anywhere]">
          {title}
        </li>
      </ol>
    </nav>
  )
}
