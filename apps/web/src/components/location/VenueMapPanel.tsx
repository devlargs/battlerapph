import { ExternalLink } from 'lucide-react'
import type { LocationDetail } from '@battlerapph/data'

import { venueMap } from '#/lib/venue-map'

export function VenueMapPanel({ location }: { location: LocationDetail }) {
  const { embedUrl, linkUrl } = venueMap(location)
  if (!embedUrl && !linkUrl) return null

  return (
    <>
      <div className="section-head">
        <h2>On the map</h2>
      </div>
      {embedUrl ? (
        <div className="mb-4 aspect-square w-full overflow-hidden border border-line bg-bg-inset">
          <iframe
            src={embedUrl}
            title={`Map of ${location.name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        </div>
      ) : null}
      {linkUrl ? (
        <a
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap border border-line-strong px-3 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Open in Google Maps
        </a>
      ) : null}
    </>
  )
}
