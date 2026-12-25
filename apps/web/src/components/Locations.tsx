import { Link } from '@tanstack/react-router'
import { MapPin } from 'lucide-react'
import { useMemo } from 'react'

import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { useLocations } from '#/hooks/use-locations'
import { groupVenuesByRegion, venueEventSummary, type VenueRegion } from '#/lib/venue-regions'
import { DataError, locationPath, type LocationListItem } from '@battlerapph/data'
import { Img } from '#/components/ui/Img'

function RegionLinks({ regions }: { regions: VenueRegion<LocationListItem>[] }) {
  return (
    <nav aria-label="Venues by region" className="border-b border-line py-(--space-xs)">
      <ul className="-mx-3 flex flex-wrap">
        {regions.map((region) => (
          <li key={region.id}>
            <Link
              to="/locations"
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

function VenueCard({ venue, priority }: { venue: LocationListItem; priority: boolean }) {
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
            {venue.name}
          </Link>
        </h3>
        {venue.province || venue.address ? (
          <p className="line-clamp-2 text-sm leading-snug text-fg-muted">
            {[venue.province, venue.address].filter(Boolean).join(' · ')}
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
  leadPictureId,
}: {
  region: VenueRegion<LocationListItem>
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
          <VenueCard key={venue._id} venue={venue} priority={venue._id === leadPictureId} />
        ))}
      </ul>
    </section>
  )
}

export default function Locations() {
  const { data, isLoading, isError, error } = useLocations()

  const regions = useMemo(() => groupVenuesByRegion(data?.locations ?? []), [data])
  const leadPictureId = regions.flatMap((region) => region.venues).find(venuePicture)?._id
  const total = data?.locations.length ?? 0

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
        <p className="flex shrink-0 items-baseline gap-2">
          <span className="score text-5xl text-fg">
            {isLoading ? '-' : total.toLocaleString()}
          </span>
          <span className="label">{total === 1 ? 'venue' : 'venues'}</span>
        </p>
      </header>

      {regions.length > 1 ? <RegionLinks regions={regions} /> : null}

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
          <EmptyState title="No venues yet" hint="Venues appear here once the archive has a card from them." />
        </div>
      ) : (
        regions.map((region) => <RegionSection key={region.id} region={region} leadPictureId={leadPictureId} />)
      )}
    </div>
  )
}
