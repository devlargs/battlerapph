import { ChevronDown } from 'lucide-react'

import { OTHER_FACT } from '@battlerapph/data'
import { useLocations } from '#/hooks/use-locations'

const EVERY_VENUE = 1000

interface VenueChoiceFieldProps {
  id: string
  label: string
  listed?: string
  value: string
  onChange: (venue: string) => void
  disabled: boolean
  isInvalid: boolean
  describedBy?: string
  className: string
}

export function VenueChoiceField({
  id,
  label,
  listed,
  value,
  onChange,
  disabled,
  isInvalid,
  describedBy,
  className,
}: VenueChoiceFieldProps) {
  const { data, isError, isLoading } = useLocations(EVERY_VENUE)
  const venues = (data?.locations ?? []).filter((venue) => venue.name !== listed)
  const errorId = `${id}-error`
  const isMissing = isError && !data

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="label block text-fg-subtle">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-busy={isLoading || undefined}
          aria-invalid={isInvalid || undefined}
          aria-describedby={[isMissing ? errorId : null, describedBy].filter(Boolean).join(' ') || undefined}
          className={className}
        >
          <option value="" disabled>
            {isLoading ? 'Loading venues…' : 'Pick a venue'}
          </option>
          {venues.map((venue) => (
            <option key={venue._id} value={venue.name}>
              {venue.name}
            </option>
          ))}
          <option value={OTHER_FACT}>{OTHER_FACT}</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle"
          aria-hidden="true"
        />
      </div>
      {isMissing ? (
        <p id={errorId} role="alert" className="text-sm text-fg-muted">
          The venues could not be loaded. Pick “{OTHER_FACT}” to write the venue yourself.
        </p>
      ) : null}
    </div>
  )
}
