import { getRouteApi, Link } from '@tanstack/react-router'
import { MapPin, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import Highlight from '#/components/ui/Highlight'
import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { useLocations } from '#/hooks/use-locations'
import { groupVenuesByRegion, venueEventSummary, type VenueRegion } from '#/lib/venue-regions'
import { searchVenues } from '#/lib/venue-search'
import { DataError, locationPath, type LocationListItem } from '@battlerapph/data'
import { Img } from '#/components/ui/Img'

const locationsRoute = getRouteApi('/_app/locations/')

function useVenueQuery() {
  const { q } = locationsRoute.useSearch()
  const navigate = locationsRoute.useNavigate()
  const [text, setText] = useState(q)
  const query = text.trim()
  const addressQuery = useRef(q)

  useEffect(() => {
    if (q === addressQuery.current) return
    addressQuery.current = q
    setText(q)
  }, [q])

  useEffect(() => {
    if (query === q) return
    const timer = window.setTimeout(() => {
      addressQuery.current = query
      void navigate({ search: { q: query }, replace: true, resetScroll: false })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [query, q, navigate])

  return { text, setText, query }
}

function RegionLinks({ regions, query }: { regions: VenueRegion<LocationListItem>[]; query: string }) {
  return (
    <nav aria-label="Venues by region" className="border-b border-line py-(--space-xs)">
      <ul className="-mx-3 flex flex-wrap">
        {regions.map((region) => (
          <li key={region.id}>
            <Link
              to="/locations"
              search={{ q: query }}
              hash={region.id}
              className="flex min-h-11 items-center gap-2 whitespace-nowrap px-3 font-display text-base font-semibold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:bg-fg hover:text-fg-inverse"
            >
              {region.name}
              <span className="tnum text-xs">
                {region.venues.length}
                <span className="sr-only"> {region.venues.length === 1 ? 'venue' : 'venues'}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function venuePicture(venue: LocationListItem) {
  return venue.cardImage ?? venue.imageSource
}

function VenueCard({
  venue,
  query,
  priority,
}: {
  venue: LocationListItem
  query: string
  priority: boolean
}) {
  const picture = venuePicture(venue)
  return (
    <li className="tile">
      <div className="tile-art aspect-[16/9]">
        {picture ? (
          <Img src={picture} alt={venue.name} width={480} height={270} priority={priority} />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <MapPin className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="font-display text-xl font-bold uppercase leading-tight text-fg">
          <Link to={locationPath(venue)} className="stretched hover:text-accent">
            <Highlight text={venue.name} query={query} />
          </Link>
        </h3>
        {venue.province || venue.address ? (
          <p className="line-clamp-2 text-sm leading-snug text-fg-muted">
            <Highlight
              text={[venue.province, venue.address].filter(Boolean).join(' · ')}
              query={query}
            />
          </p>
        ) : null}
        <p className="tnum mt-auto pt-1 text-xs font-semibold text-fg-muted">
          {venueEventSummary(venue)}
        </p>
      </div>
    </li>
  )
}

function RegionSection({
  region,
  query,
  leadPictureId,
}: {
  region: VenueRegion<LocationListItem>
  query: string
  leadPictureId: string | undefined
}) {
  const count = region.venues.length
  return (
    <section aria-labelledby={region.id} className="pt-10">
      <div className="section-head">
        <h2 id={region.id} className="scroll-mt-24">
          {region.name}
        </h2>
        <p className="text-sm text-fg-muted">
          {[...region.provinces, `${count} ${count === 1 ? 'venue' : 'venues'}`].join(' · ')}
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {region.venues.map((venue) => (
          <VenueCard
            key={venue._id}
            venue={venue}
            query={query}
            priority={venue._id === leadPictureId}
          />
        ))}
      </ul>
    </section>
  )
}

export default function Locations() {
  const { data, isLoading, isError, error } = useLocations()

  const { text, setText, query } = useVenueQuery()

  const venues = useMemo(() => searchVenues(data?.locations ?? [], query), [data, query])
  const regions = useMemo(() => groupVenuesByRegion(venues), [venues])
  const leadPictureId = regions.flatMap((region) => region.venues).find(venuePicture)?._id
  const total = venues.length

  const errorMessage =
    error instanceof DataError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load venues'

  return (
    <div className="shell py-8 sm:py-10">
      <header className="flex flex-col gap-4 border-b-[3px] border-fg pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-display uppercase text-fg">Venues</h1>
          <p className="mt-3 max-w-measure text-base leading-normal text-fg-muted">
            Every room the archive has a card from: gyms, bars, convention halls
            and open grounds. Open one for the events held there.
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2" aria-live="polite">
          <span className="score text-5xl text-fg">
            {isLoading ? '-' : total.toLocaleString()}
          </span>
          <span className="label">{total === 1 ? 'venue' : 'venues'}</span>
        </p>
      </header>

      <div className="relative border-b border-line py-4">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
          aria-hidden="true"
        />
        <input
          id="venue-search-field"
          type="text"
          aria-label="Search venues"
          placeholder="Search by name, city or region…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-11 w-full border border-line-strong bg-surface pl-10 pr-3 text-base text-fg outline-none transition-colors focus:border-fg"
        />
      </div>

      {regions.length > 1 ? <RegionLinks regions={regions} query={query} /> : null}

      {isError ? (
        <div className="pt-6">
          <ErrorState title="Could not load venues" message={errorMessage} />
        </div>
      ) : isLoading ? (
        <div className="pt-6">
          <LoadingGrid items={6} />
        </div>
      ) : total === 0 ? (
        <div className="pt-6">
          {query ? (
            <EmptyState
              title={`No venues match “${query}”`}
              hint="Try a shorter name, a city or a region, or clear the search to see every venue."
              action={
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="min-h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:bg-fg hover:text-fg-inverse"
                >
                  Clear search
                </button>
              }
            />
          ) : (
            <EmptyState title="No venues yet" hint="Venues appear here once the archive has a card from them." />
          )}
        </div>
      ) : (
        regions.map((region) => (
          <RegionSection key={region.id} region={region} query={query} leadPictureId={leadPictureId} />
        ))
      )}
    </div>
  )
}
