import { Link } from '@tanstack/react-router'
import { MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'

import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { useLocations } from '#/hooks/use-locations'
import { DataError, locationPath } from '@battlerapph/data'

const ALL_REGIONS = '__all__'

export default function Locations() {
  const { data, isLoading, isError, error } = useLocations()
  const [region, setRegion] = useState(ALL_REGIONS)

  const locations = data?.locations ?? []

  const regions = useMemo(() => {
    const set = new Set<string>()
    locations.forEach((l) => {
      if (l.region) set.add(l.region)
    })
    return Array.from(set).sort()
  }, [locations])

  const visible = useMemo(
    () =>
      region === ALL_REGIONS
        ? locations
        : locations.filter((l) => l.region === region),
    [locations, region],
  )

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
            {isLoading ? '-' : visible.length.toLocaleString()}
          </span>
          <span className="label">{visible.length === 1 ? 'venue' : 'venues'}</span>
        </p>
      </header>

      {regions.length > 1 ? (
        <div
          role="group"
          aria-label="Filter by region"
          className="scrollbar-thin -mx-4 flex overflow-x-auto border-b border-line px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {[ALL_REGIONS, ...regions].map((value) => {
            const isOn = region === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRegion(value)}
                aria-pressed={isOn}
                className={`relative flex min-h-12 shrink-0 items-center whitespace-nowrap px-3 font-display text-base font-semibold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out ${
                  isOn
                    ? 'text-fg after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-accent'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                {value === ALL_REGIONS ? `All · ${locations.length}` : value}
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="pt-6">
        {isError ? (
          <ErrorState title="Could not load venues" message={errorMessage} />
        ) : isLoading ? (
          <LoadingGrid items={6} />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No venues in this region"
            hint="Pick another region, or clear the filter to see every room."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((location) => (
              <li key={location._id} className="tile">
                <div className="tile-art aspect-[16/9]">
                  {location.imageSource ? (
                    <img
                      src={location.imageSource}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">
                      <MapPin className="h-6 w-6 text-fg-subtle" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  {location.region ? (
                    <span className="label">{location.region}</span>
                  ) : null}
                  <h2 className="font-display text-xl font-bold uppercase leading-tight text-fg">
                    <Link to={locationPath(location)} className="stretched hover:text-accent">
                      {location.name}
                    </Link>
                  </h2>

                  {location.province || location.address ? (
                    <p className="line-clamp-2 text-sm leading-snug text-fg-muted">
                      {[location.province, location.address].filter(Boolean).join(' · ')}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
