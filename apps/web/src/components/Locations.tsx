import { Link } from '@tanstack/react-router'
import { MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'

import { EmptyState, ErrorState, LoadingGrid } from '#/components/ui/state'
import { useLocations } from '#/hooks/use-locations'
import { locationPath } from '#/services/supabase/locations'
import { DataError } from '#/services/supabase/client'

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
      <header className="border-b-2 border-fg pb-6">
        <p className="label text-accent">Directory</p>
        <h1 className="mt-3 font-display text-display-s text-fg">Venues</h1>
        <p className="mt-4 max-w-measure text-sm leading-normal text-fg-muted">
          Every room the archive has a card from: gyms, bars, convention halls
          and open grounds. Open one for the events held there.
        </p>
      </header>

      {regions.length > 1 ? (
        <div className="scrollbar-thin -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[ALL_REGIONS, ...regions].map((value) => {
            const isOn = region === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRegion(value)}
                aria-pressed={isOn}
                className={`label shrink-0 whitespace-nowrap border px-3 py-2 transition-colors duration-[--dur-fast] ease-out ${
                  isOn
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-line text-fg-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                {value === ALL_REGIONS ? `All · ${locations.length}` : value}
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="pt-8">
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
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((location) => (
              <li key={location._id} className="tile reveal-up">
                <div className="tile-art aspect-[16/10]">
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
                  {location.region ? (
                    <span className="tag absolute left-0 top-0 bg-accent text-accent-fg">
                      {location.region}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h2 className="font-display text-xl text-fg">
                    <Link
                      to={locationPath(location)}
                      className="after:absolute after:inset-0 after:content-['']"
                    >
                      {location.name}
                    </Link>
                  </h2>

                  {location.province ? (
                    <p className="label mt-2 text-accent">{location.province}</p>
                  ) : null}

                  {location.address ? (
                    <p className="mt-3 line-clamp-2 text-xs leading-normal text-fg-muted">
                      {location.address}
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
